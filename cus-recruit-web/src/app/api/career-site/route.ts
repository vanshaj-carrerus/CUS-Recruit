import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { serializeCareerSite, toPlainSubdocument } from "@/lib/career-site/serialize";
import {
  addPageFromTemplate,
  ensureUniquePageSlug,
  getOrCreateCareerSite,
  slugifyPageTitle,
  type PageTemplateId,
} from "@/lib/career-site/service";
import type {
  CareerSiteBlock,
  CareerSitePage,
  CareerSiteSnapshot,
  CareerSiteTheme,
} from "@/lib/career-site/types";
import { connectToDatabase } from "@/lib/mongodb";
import { CareerSiteModel } from "@/models/careerSite";

function normalizePages(pages: CareerSitePage[] | undefined) {
  if (!pages?.length) return [];

  return pages
    .map((page, index) => {
      const plain = toPlainSubdocument(page);

      return {
        ...plain,
        id: plain.id,
        order: plain.order ?? index,
        blocks: (plain.blocks ?? []).map((block) => toPlainSubdocument(block)) as CareerSiteBlock[],
        visible: plain.visible ?? true,
      };
    })
    .sort((a, b) => a.order - b.order);
}

function normalizeSnapshot(body: Partial<CareerSiteSnapshot>) {
  return {
    pages: normalizePages(body.pages),
    theme: body.theme as CareerSiteTheme,
    updatedAt: new Date(),
  };
}

export async function GET() {
  try {
    const { tenant } = await requireUserPermission("career_site.manage");
    const site = await getOrCreateCareerSite(String(tenant._id));

    return NextResponse.json({
      tenantSlug: tenant.slug,
      site,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}

export async function PUT(request: Request) {
  try {
    const { tenant } = await requireUserPermission("career_site.manage");
    const body = (await request.json()) as {
      draft?: Partial<CareerSiteSnapshot>;
      action?: "save" | "add_page" | "delete_page";
      pageTitle?: string;
      pageTemplate?: PageTemplateId;
      pageId?: string;
    };

    await connectToDatabase();
    const tenantId = String(tenant._id);
    const site = await CareerSiteModel.findOne({ tenantId });

    if (!site) {
      return NextResponse.json({ message: "Career site not found." }, { status: 404 });
    }

    if (body.action === "add_page") {
      const pages = normalizePages(site.draft.pages as CareerSitePage[]);
      const templateId = body.pageTemplate ?? "blank";
      const result = addPageFromTemplate(pages, {
        templateId,
        title: body.pageTitle,
      });

      if (result.alreadyExists) {
        return NextResponse.json({
          message: "Page already exists.",
          site: serializeCareerSite(site),
          page: result.page,
          alreadyExists: true,
        });
      }

      site.set("draft", {
        pages: result.pages,
        theme: site.draft.theme,
        updatedAt: new Date(),
      });
      site.status = "draft";
      await site.save();

      return NextResponse.json({
        message: "Page added.",
        site: serializeCareerSite(site),
        page: result.page,
        alreadyExists: false,
      });
    }

    if (body.action === "delete_page") {
      const pageId = body.pageId;
      if (!pageId) {
        return NextResponse.json({ message: "Page id is required." }, { status: 400 });
      }

      const pages = normalizePages(site.draft.pages as CareerSitePage[]);
      const target = pages.find((page) => page.id === pageId);

      if (!target) {
        return NextResponse.json({ message: "Page not found." }, { status: 404 });
      }

      if (
        target.pageType === "home" ||
        target.pageType === "jobs" ||
        target.pageType === "job"
      ) {
        return NextResponse.json(
          { message: "System pages cannot be deleted." },
          { status: 400 },
        );
      }

      site.set("draft", {
        pages: pages
          .filter((page) => page.id !== pageId)
          .map((page, index) => ({ ...page, order: index })),
        theme: site.draft.theme,
        updatedAt: new Date(),
      });
      site.status = "draft";
      await site.save();

      return NextResponse.json({
        message: "Page deleted.",
        site: serializeCareerSite(site),
      });
    }

    if (!body.draft) {
      return NextResponse.json({ message: "Draft payload is required." }, { status: 400 });
    }

    const pages = normalizePages(body.draft.pages).map((page) => ({
      ...page,
      slug: ensureUniquePageSlug(
        normalizePages(body.draft?.pages),
        slugifyPageTitle(page.slug || page.title),
        page.id,
      ),
    }));

    site.set("draft", normalizeSnapshot({
      ...body.draft,
      pages,
    }));
    site.status = "draft";
    await site.save();

    return NextResponse.json({
      message: "Career site saved.",
      site: serializeCareerSite(site),
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
