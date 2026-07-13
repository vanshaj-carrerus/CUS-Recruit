import type {
  CareerSite,
  CareerSiteBlock,
  CareerSitePage,
  CareerSiteSnapshot,
  CareerSiteTheme,
} from "@/lib/career-site/types";
import {
  createDefaultPages,
  defaultTheme,
  ensureJobTemplateInPages,
} from "@/lib/career-site/utils";

export function toPlainSubdocument<T>(value: T): T {
  if (
    value &&
    typeof value === "object" &&
    "toObject" in value &&
    typeof (value as { toObject?: () => T }).toObject === "function"
  ) {
    return (value as { toObject: () => T }).toObject();
  }

  return value;
}

function readId(doc: { id?: string; get?: (key: string) => unknown }): string {
  if (typeof doc.get === "function") {
    const value = doc.get("id");
    if (value != null && value !== "") {
      return String(value);
    }
  }

  return doc.id != null ? String(doc.id) : "";
}

function toPlainRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object") {
    return {};
  }

  return JSON.parse(JSON.stringify(value)) as Record<string, unknown>;
}

function serializeBlock(block: CareerSiteBlock): CareerSiteBlock {
  const plain = toPlainSubdocument(block);
  const stylesByViewport = toPlainRecord(plain.stylesByViewport);
  const contentByViewport = toPlainRecord(plain.contentByViewport);

  return {
    id: readId(plain),
    type: plain.type,
    label: plain.label,
    content: toPlainRecord(plain.content),
    styles: toPlainRecord(plain.styles) as CareerSiteBlock["styles"],
    stylesByViewport:
      Object.keys(stylesByViewport).length > 0
        ? (stylesByViewport as CareerSiteBlock["stylesByViewport"])
        : undefined,
    contentByViewport:
      Object.keys(contentByViewport).length > 0
        ? (contentByViewport as CareerSiteBlock["contentByViewport"])
        : undefined,
    children: plain.children?.map(serializeBlock),
  };
}

function serializePage(page: CareerSitePage): CareerSitePage {
  const plain = toPlainSubdocument(page);

  return {
    id: readId(plain),
    slug: plain.slug,
    title: plain.title,
    icon: plain.icon,
    pageType: plain.pageType,
    blocks: (plain.blocks ?? []).map(serializeBlock),
    visible: plain.visible ?? true,
    order: plain.order ?? 0,
  };
}

function serializeTheme(theme?: Partial<CareerSiteTheme>): CareerSiteTheme {
  const defaults = defaultTheme();
  return {
    primaryColor: theme?.primaryColor ?? defaults.primaryColor,
    secondaryColor: theme?.secondaryColor ?? defaults.secondaryColor,
    backgroundColor: theme?.backgroundColor ?? defaults.backgroundColor,
    textColor: theme?.textColor ?? defaults.textColor,
    headingFont: theme?.headingFont ?? defaults.headingFont,
    bodyFont: theme?.bodyFont ?? defaults.bodyFont,
    logoUrl: theme?.logoUrl ?? defaults.logoUrl,
    logoAlt: theme?.logoAlt ?? defaults.logoAlt,
    showHeader: theme?.showHeader ?? defaults.showHeader,
    showNav: theme?.showNav ?? defaults.showNav,
    headerSticky: theme?.headerSticky ?? defaults.headerSticky,
    showFooter: theme?.showFooter ?? defaults.showFooter,
    footerText: theme?.footerText ?? defaults.footerText,
    footerShowPrivacy: theme?.footerShowPrivacy ?? defaults.footerShowPrivacy,
  };
}

function serializeSnapshot(
  snapshot?: {
    pages?: CareerSitePage[];
    theme?: Partial<CareerSiteTheme>;
    updatedAt?: Date | string;
  } | null,
  preferJobTemplate?: CareerSitePage | null,
): CareerSiteSnapshot {
  const pages = ensureJobTemplateInPages(
    (snapshot?.pages ?? createDefaultPages()).map(serializePage),
    preferJobTemplate,
  );

  return {
    pages: pages.sort((a, b) => a.order - b.order),
    theme: serializeTheme(snapshot?.theme),
    updatedAt: snapshot?.updatedAt
      ? new Date(snapshot.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

export function serializeCareerSite(doc: unknown): CareerSite {
  const source = doc as {
    _id: unknown;
    tenantId: string;
    status?: string;
    draft?: {
      pages?: CareerSitePage[];
      theme?: Partial<CareerSiteTheme>;
      updatedAt?: Date | string;
    };
    published?: {
      pages?: CareerSitePage[];
      theme?: Partial<CareerSiteTheme>;
      updatedAt?: Date | string;
    } | null;
  };

  const draft = serializeSnapshot(source.draft);
  const draftJobTemplate = draft.pages.find((page) => page.pageType === "job") ?? null;
  const published = source.published
    ? serializeSnapshot(source.published, draftJobTemplate)
    : null;

  const hasUnpublishedChanges =
    !published ||
    JSON.stringify({ pages: draft.pages, theme: draft.theme }) !==
      JSON.stringify({ pages: published.pages, theme: published.theme }) ||
    source.status === "draft";

  return {
    id: String(source._id),
    tenantId: source.tenantId,
    status: source.status === "published" ? "published" : "draft",
    hasUnpublishedChanges,
    draft,
    published,
  };
}
