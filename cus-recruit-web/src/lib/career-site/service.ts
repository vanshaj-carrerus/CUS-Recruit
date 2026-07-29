import { connectToDatabase } from "@/lib/mongodb";
import { serializeCareerSite } from "@/lib/career-site/serialize";
import {
  createPageFromTemplate,
  findExistingUniquePage,
  PAGE_TEMPLATES,
  type PageTemplateId,
} from "@/lib/career-site/templates";
import type { CareerSitePage, CareerSiteSnapshot } from "@/lib/career-site/types";
import { JOB_TEMPLATE_SLUG } from "@/lib/career-site/types";
import {
  createDefaultPages,
  createId,
  defaultTheme,
  ensureJobTemplateInPages,
  getJobTemplatePage,
} from "@/lib/career-site/utils";
import { CareerSiteModel } from "@/models/careerSite";

export type { PageTemplateId };

export async function getOrCreateCareerSite(tenantId: string) {
  await connectToDatabase();

  let site = await CareerSiteModel.findOne({ tenantId });

  if (!site) {
    site = await CareerSiteModel.create({
      tenantId,
      status: "draft",
      draft: {
        pages: createDefaultPages(),
        theme: defaultTheme(),
        updatedAt: new Date(),
      },
      published: null,
    });
  } else {
    const draftPlain = JSON.parse(
      JSON.stringify(site.draft?.pages ?? []),
    ) as CareerSitePage[];
    const draftPages = ensureJobTemplateInPages(draftPlain);
    const draftJob = getJobTemplatePage(draftPages);
    const draftNeedsSave = JSON.stringify(draftPlain) !== JSON.stringify(draftPages);

    let publishedNeedsSave = false;
    let publishedPages: CareerSitePage[] | null = null;
    if (site.published?.pages) {
      const publishedPlain = JSON.parse(
        JSON.stringify(site.published.pages),
      ) as CareerSitePage[];
      publishedPages = ensureJobTemplateInPages(publishedPlain, draftJob);
      publishedNeedsSave =
        JSON.stringify(publishedPlain) !== JSON.stringify(publishedPages);
    }

    if (draftNeedsSave || publishedNeedsSave) {
      site.set("draft", {
        pages: draftPages,
        theme: site.draft.theme,
        updatedAt: site.draft.updatedAt ?? new Date(),
      });
      if (publishedPages && site.published) {
        site.set("published", {
          pages: publishedPages,
          theme: site.published.theme,
          updatedAt: site.published.updatedAt ?? new Date(),
        });
      }
      await site.save();
    }
  }

  return serializeCareerSite(site);
}

export async function getPublishedCareerSite(tenantId: string) {
  await connectToDatabase();

  const site = await CareerSiteModel.findOne({ tenantId });
  if (!site || site.status !== "published" || !site.published) {
    return null;
  }

  return serializeCareerSite(site);
}

export function getPageFromSnapshot(
  snapshot: CareerSiteSnapshot,
  pageSlug: string,
): CareerSitePage | null {
  if (pageSlug === JOB_TEMPLATE_SLUG) {
    return null;
  }

  return (
    snapshot.pages.find(
      (page) =>
        page.slug === pageSlug &&
        page.visible !== false &&
        page.pageType !== "job",
    ) ?? null
  );
}

export function slugifyPageTitle(title: string) {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function ensureUniquePageSlug(
  pages: CareerSitePage[],
  slug: string,
  excludeId?: string,
) {
  let candidate = slug || "page";
  let counter = 1;

  while (
    pages.some((page) => page.slug === candidate && page.id !== excludeId)
  ) {
    candidate = `${slug}-${counter}`;
    counter += 1;
  }

  return candidate;
}

export function createPageFromTitle(title: string, pages: CareerSitePage[]) {
  const slug = ensureUniquePageSlug(pages, slugifyPageTitle(title));
  const order = pages.length;

  return {
    id: createId(),
    slug,
    title: title.trim() || "Untitled page",
    icon: "file",
    pageType: "custom" as const,
    visible: true,
    order,
    blocks: [],
  };
}

export function addPageFromTemplate(
  pages: CareerSitePage[],
  options: { templateId: PageTemplateId; title?: string },
) {
  const meta = PAGE_TEMPLATES.find((item) => item.id === options.templateId);

  if (meta?.uniqueKey) {
    const existing = findExistingUniquePage(pages, meta.uniqueKey);
    if (existing) {
      return { page: existing, alreadyExists: true as const, pages };
    }
  }

  const page = createPageFromTemplate({
    templateId: options.templateId,
    title: options.title?.trim() || meta?.defaultTitle || "New page",
    pages,
    slugify: slugifyPageTitle,
    ensureUniqueSlug: ensureUniquePageSlug,
  });

  return {
    page,
    alreadyExists: false as const,
    pages: [...pages, page],
  };
}
