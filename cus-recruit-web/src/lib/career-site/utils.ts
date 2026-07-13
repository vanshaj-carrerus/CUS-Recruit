import type { CSSProperties } from "react";

import type {
  BlockStyles,
  BlockType,
  CareerSiteBlock,
  CareerSitePage,
  CareerSiteTheme,
  ViewportContentKey,
  ViewportMode,
} from "@/lib/career-site/types";
import {
  JOB_TEMPLATE_SLUG,
  VIEWPORT_BREAKPOINTS,
  VIEWPORT_CONTENT_KEYS,
} from "@/lib/career-site/types";

export function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function defaultTheme(): CareerSiteTheme {
  return {
    primaryColor: "#4f46e5",
    secondaryColor: "#eef2ff",
    backgroundColor: "#ffffff",
    textColor: "#0f172a",
    headingFont: "sans",
    bodyFont: "sans",
    logoUrl: "",
    logoAlt: "Company logo",
    showHeader: true,
    showNav: true,
    headerSticky: true,
    showFooter: true,
    footerText: "Join our team and help build the future.",
    footerShowPrivacy: true,
  };
}

const BLOCK_DEFAULTS: Record<
  CareerSiteBlock["type"],
  { content: Record<string, unknown>; styles: BlockStyles }
> = {
  section: {
    content: { fullWidth: true },
    styles: {
      paddingTop: "48px",
      paddingBottom: "48px",
      paddingLeft: "24px",
      paddingRight: "24px",
      maxWidth: "1200px",
      backgroundColor: "transparent",
    },
  },
  hero: {
    content: {
      heading: "Build your future with us",
      subheading:
        "Explore opportunities and join a team that values growth, collaboration, and impact.",
      ctaLabel: "View open roles",
      ctaHref: "#jobs",
      showCta: true,
      overlayOpacity: 0.35,
      headingStyles: {
        fontSize: "4xl",
        fontWeight: "bold",
        textColor: "#ffffff",
      },
      subheadingStyles: {
        fontSize: "lg",
        fontWeight: "normal",
        textColor: "#ffffff",
      },
      buttonStyles: {
        fontSize: "sm",
        fontWeight: "semibold",
        textColor: "#ffffff",
      },
    },
    styles: {
      minHeight: "520px",
      textAlign: "center",
      textColor: "#ffffff",
      backgroundColor: "#1e293b",
      backgroundImage: "",
      backgroundSize: "cover",
      backgroundPosition: "center",
      paddingTop: "80px",
      paddingBottom: "80px",
      paddingLeft: "24px",
      paddingRight: "24px",
    },
  },
  heading: {
    content: {
      text: "Section heading",
      level: "h2",
    },
    styles: {
      fontSize: "3xl",
      fontWeight: "bold",
      textAlign: "left",
      marginBottom: "16px",
    },
  },
  paragraph: {
    content: {
      text: "Add your content here. Tell candidates about your culture, mission, and what makes your company a great place to work.",
    },
    styles: {
      fontSize: "base",
      fontWeight: "normal",
      lineHeight: "1.75",
      textAlign: "left",
      marginBottom: "16px",
    },
  },
  button: {
    content: {
      label: "Learn more",
      href: "#",
      variant: "primary",
    },
    styles: {
      textAlign: "left",
      marginTop: "8px",
      marginBottom: "8px",
    },
  },
  image: {
    content: {
      src: "",
      alt: "Image",
      caption: "",
    },
    styles: {
      width: "100%",
      borderRadius: "12px",
      marginTop: "16px",
      marginBottom: "16px",
    },
  },
  "jobs-list": {
    content: {
      heading: "Open positions",
      emptyMessage: "No published roles right now. Check back soon.",
      showTeam: true,
      showLocation: true,
    },
    styles: {
      marginTop: "24px",
      marginBottom: "24px",
    },
  },
  divider: {
    content: {},
    styles: {
      marginTop: "24px",
      marginBottom: "24px",
      borderColor: "#e2e8f0",
      borderWidth: "1px",
    },
  },
  columns: {
    content: { columnCount: 2 },
    styles: {
      gap: "24px",
      marginTop: "16px",
      marginBottom: "16px",
    },
  },
  banner: {
    content: {
      text: "Important notice for candidates",
      variant: "info",
      dismissible: false,
    },
    styles: {
      paddingTop: "12px",
      paddingBottom: "12px",
      paddingLeft: "16px",
      paddingRight: "16px",
      backgroundColor: "#fef3c7",
      textColor: "#92400e",
      textAlign: "center",
      fontSize: "sm",
    },
  },
  spacer: {
    content: {},
    styles: {
      minHeight: "48px",
    },
  },
  card: {
    content: {
      title: "Card title",
      body: "Card body text goes here.",
    },
    styles: {
      paddingTop: "24px",
      paddingBottom: "24px",
      paddingLeft: "24px",
      paddingRight: "24px",
      backgroundColor: "#ffffff",
      borderRadius: "12px",
      borderWidth: "1px",
      borderColor: "#e2e8f0",
      marginTop: "16px",
      marginBottom: "16px",
    },
  },
  "job-hero": {
    content: {
      ctaLabel: "Apply",
      ctaHref: "#apply",
      showCta: true,
      showScrollHint: true,
    },
    styles: {
      minHeight: "70vh",
      textAlign: "center",
      textColor: "#ffffff",
      backgroundColor: "#2a2a2a",
      backgroundImage: "",
      backgroundSize: "cover",
      backgroundPosition: "center",
      paddingTop: "120px",
      paddingBottom: "96px",
      paddingLeft: "24px",
      paddingRight: "24px",
    },
  },
  "job-description": {
    content: {
      heading: "Job Description",
    },
    styles: {
      marginTop: "0",
      marginBottom: "24px",
    },
  },
  "job-meta": {
    content: {
      showLocation: true,
      showEmploymentType: true,
      showTeam: true,
      showWorkType: true,
      showCompensation: false,
    },
    styles: {
      marginTop: "32px",
      marginBottom: "0",
      paddingTop: "24px",
      paddingBottom: "24px",
      paddingLeft: "24px",
      paddingRight: "24px",
      backgroundColor: "#f3f4f6",
      borderRadius: "0",
    },
  },
  "job-requirements": {
    content: {
      heading: "Requirements",
    },
    styles: {
      marginTop: "32px",
      marginBottom: "0",
    },
  },
  "job-apply": {
    content: {
      heading: "Apply for this role",
      subheading: "Complete your profile and upload your resume.",
      anchorId: "apply",
    },
    styles: {
      marginTop: "0",
      marginBottom: "0",
      paddingTop: "48px",
      paddingBottom: "64px",
      maxWidth: "640px",
    },
  },
};

function cloneBlockTree(block: CareerSiteBlock): CareerSiteBlock {
  return {
    ...block,
    id: createId(),
    content: { ...block.content },
    styles: { ...block.styles },
    stylesByViewport: block.stylesByViewport
      ? {
          tablet: block.stylesByViewport.tablet
            ? { ...block.stylesByViewport.tablet }
            : undefined,
          mobile: block.stylesByViewport.mobile
            ? { ...block.stylesByViewport.mobile }
            : undefined,
        }
      : undefined,
    contentByViewport: block.contentByViewport
      ? {
          tablet: block.contentByViewport.tablet
            ? { ...block.contentByViewport.tablet }
            : undefined,
          mobile: block.contentByViewport.mobile
            ? { ...block.contentByViewport.mobile }
            : undefined,
        }
      : undefined,
    children: block.children?.map(cloneBlockTree),
  };
}

export function createBlock(
  type: CareerSiteBlock["type"],
  overrides?: Partial<CareerSiteBlock>,
): CareerSiteBlock {
  const base = BLOCK_DEFAULTS[type];

  const defaultChildren =
    type === "columns" && !overrides?.children
      ? [
          createBlock("paragraph", { content: { text: "Column one content" } }),
          createBlock("paragraph", { content: { text: "Column two content" } }),
        ]
      : type === "section" && !overrides?.children
        ? []
        : undefined;

  const childrenSource = overrides?.children ?? defaultChildren;

  return {
    id: createId(),
    type,
    label: overrides?.label,
    content: { ...base.content, ...overrides?.content },
    styles: { ...base.styles, ...overrides?.styles },
    children: childrenSource?.map(cloneBlockTree),
  };
}

function defaultHomeBlocks(): CareerSiteBlock[] {
  return [
    createBlock("hero", {
      content: {
        heading: "This is your career site",
        subheading:
          "Customize this page with blocks, sections, typography, and styles. Publish when you are ready for candidates to see it.",
        ctaLabel: "Browse jobs",
        ctaHref: "/jobs",
        showCta: true,
        overlayOpacity: 0.4,
      },
    }),
    createBlock("section", {
      children: [
        createBlock("heading", {
          content: { text: "Why join us", level: "h2" },
          styles: { textAlign: "center", fontSize: "3xl", marginBottom: "12px" },
        }),
        createBlock("paragraph", {
          content: {
            text: "Share your company story, values, and culture. Drag blocks, edit text inline, and style every element to match your brand.",
          },
          styles: { textAlign: "center", maxWidth: "640px", marginBottom: "32px" },
        }),
        createBlock("columns", {
          children: [
            createBlock("card", {
              content: {
                title: "Growth",
                body: "Invest in your career with mentorship and learning opportunities.",
              },
            }),
            createBlock("card", {
              content: {
                title: "Impact",
                body: "Work on meaningful projects that make a difference.",
              },
            }),
            createBlock("card", {
              content: {
                title: "Culture",
                body: "Collaborate with a diverse, supportive team.",
              },
            }),
          ],
          content: { columnCount: 3 },
          styles: { gap: "20px" },
        }),
      ],
      styles: {
        paddingTop: "64px",
        paddingBottom: "64px",
        maxWidth: "1100px",
        backgroundColor: "#f8fafc",
      },
    }),
  ];
}

function defaultJobsBlocks(): CareerSiteBlock[] {
  return [
    createBlock("section", {
      children: [
        createBlock("heading", {
          content: { text: "Open roles", level: "h1" },
          styles: { fontSize: "4xl", marginBottom: "8px" },
        }),
        createBlock("paragraph", {
          content: {
            text: "Explore current opportunities and apply directly through our career portal.",
          },
          styles: { marginBottom: "24px", textColor: "#64748b" },
        }),
        createBlock("jobs-list"),
      ],
      styles: {
        paddingTop: "48px",
        paddingBottom: "64px",
        maxWidth: "900px",
      },
    }),
  ];
}

function defaultPlaceholderBlocks(title: string): CareerSiteBlock[] {
  return [
    createBlock("section", {
      children: [
        createBlock("heading", {
          content: { text: title, level: "h1" },
          styles: { fontSize: "4xl", marginBottom: "16px" },
        }),
        createBlock("paragraph", {
          content: {
            text: `Customize the ${title} page with your own content, images, and layout blocks.`,
          },
        }),
      ],
      styles: { paddingTop: "48px", paddingBottom: "48px", maxWidth: "900px" },
    }),
  ];
}

export function defaultJobPageBlocks(): CareerSiteBlock[] {
  return [
    createBlock("job-hero"),
    createBlock("section", {
      children: [
        createBlock("job-description"),
        createBlock("job-requirements"),
        createBlock("job-meta"),
      ],
      styles: {
        paddingTop: "64px",
        paddingBottom: "64px",
        paddingLeft: "24px",
        paddingRight: "24px",
        maxWidth: "720px",
        backgroundColor: "#ffffff",
      },
    }),
    createBlock("section", {
      children: [
        createBlock("heading", {
          content: { text: "Hiring Team", level: "h2" },
          styles: {
            textAlign: "center",
            fontSize: "2xl",
            fontWeight: "semibold",
            marginBottom: "32px",
          },
        }),
        createBlock("columns", {
          content: { columnCount: 2 },
          children: [
            createBlock("card", {
              content: {
                title: "Alex Morgan",
                body: "Hiring Manager",
              },
              styles: {
                textAlign: "center",
                backgroundColor: "transparent",
                borderWidth: "0",
                paddingTop: "8px",
                paddingBottom: "8px",
              },
            }),
            createBlock("card", {
              content: {
                title: "Jordan Lee",
                body: "Talent Partner",
              },
              styles: {
                textAlign: "center",
                backgroundColor: "transparent",
                borderWidth: "0",
                paddingTop: "8px",
                paddingBottom: "8px",
              },
            }),
          ],
          styles: { gap: "32px", maxWidth: "480px" },
        }),
      ],
      styles: {
        paddingTop: "64px",
        paddingBottom: "64px",
        paddingLeft: "24px",
        paddingRight: "24px",
        backgroundColor: "#f5f5f5",
        textAlign: "center",
      },
    }),
    createBlock("section", {
      content: { fullWidth: true },
      children: [
        createBlock("columns", {
          content: { columnCount: 2 },
          children: [
            createBlock("card", {
              content: {
                title: "Location",
                body: "Add your office address or remote-work details here. Candidates see this on every job page.",
              },
              styles: {
                paddingTop: "48px",
                paddingBottom: "48px",
                paddingLeft: "40px",
                paddingRight: "40px",
                backgroundColor: "#111111",
                textColor: "#ffffff",
                borderWidth: "0",
                borderRadius: "0",
                marginTop: "0",
                marginBottom: "0",
                minHeight: "240px",
              },
            }),
            createBlock("card", {
              content: {
                title: "",
                body: "Map or office photo placeholder — upload an image in the builder to replace this.",
              },
              styles: {
                paddingTop: "48px",
                paddingBottom: "48px",
                paddingLeft: "24px",
                paddingRight: "24px",
                backgroundColor: "#e5e5e5",
                textColor: "#737373",
                textAlign: "center",
                borderWidth: "0",
                borderRadius: "0",
                marginTop: "0",
                marginBottom: "0",
                minHeight: "240px",
              },
            }),
          ],
          styles: {
            gap: "0",
            marginTop: "0",
            marginBottom: "0",
            width: "100%",
            maxWidth: "100%",
          },
        }),
      ],
      styles: {
        paddingTop: "0",
        paddingBottom: "0",
        paddingLeft: "0",
        paddingRight: "0",
        maxWidth: "100%",
        width: "100%",
        backgroundColor: "transparent",
      },
    }),
    createBlock("section", {
      children: [
        createBlock("heading", {
          content: { text: "Our Perks & Benefits", level: "h2" },
          styles: {
            textAlign: "center",
            fontSize: "2xl",
            fontWeight: "semibold",
            marginBottom: "24px",
          },
        }),
        createBlock("paragraph", {
          content: {
            text: "• Competitive compensation and equity\n• Flexible working hours and remote options\n• Health insurance and wellness stipend\n• Learning budget and career growth support\n• Generous paid time off",
          },
          styles: {
            textAlign: "center",
            lineHeight: "2",
            maxWidth: "520px",
            textColor: "#404040",
          },
        }),
      ],
      styles: {
        paddingTop: "72px",
        paddingBottom: "72px",
        paddingLeft: "24px",
        paddingRight: "24px",
        backgroundColor: "#ffffff",
        textAlign: "center",
      },
    }),
    createBlock("section", {
      children: [
        createBlock("heading", {
          content: { text: "Workplace, Culture & Diversity", level: "h2" },
          styles: {
            textAlign: "center",
            fontSize: "2xl",
            fontWeight: "semibold",
            textColor: "#ffffff",
            marginBottom: "20px",
          },
        }),
        createBlock("paragraph", {
          content: {
            text: "We believe great work happens when people feel they belong. Edit this section to share your values, inclusion commitments, and what makes your culture unique.",
          },
          styles: {
            textAlign: "center",
            textColor: "#d4d4d4",
            lineHeight: "1.8",
            maxWidth: "640px",
          },
        }),
      ],
      styles: {
        paddingTop: "80px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
        backgroundColor: "#111111",
        textAlign: "center",
      },
    }),
    createBlock("section", {
      children: [createBlock("job-apply")],
      styles: {
        paddingTop: "48px",
        paddingBottom: "80px",
        paddingLeft: "24px",
        paddingRight: "24px",
        maxWidth: "720px",
        backgroundColor: "#ffffff",
      },
    }),
  ];
}

export function createDefaultJobPage(order = 0): CareerSitePage {
  return {
    id: "job-template",
    slug: JOB_TEMPLATE_SLUG,
    title: "Job page",
    icon: "briefcase",
    pageType: "job",
    visible: false,
    order,
    blocks: defaultJobPageBlocks(),
  };
}

function repairBlockLayout(block: CareerSiteBlock): CareerSiteBlock {
  const styles = { ...(block.styles ?? {}) };
  if (styles.maxWidth === "none") {
    styles.maxWidth = "100%";
  }
  if (styles.width === "none") {
    styles.width = "100%";
  }

  return {
    ...block,
    styles,
    children: block.children?.map(repairBlockLayout),
  };
}

/** Ensures every snapshot has exactly one protected job template page. */
export function ensureJobTemplateInPages(
  pages: CareerSitePage[],
  preferTemplate?: CareerSitePage | null,
): CareerSitePage[] {
  const withRepairedLayouts = pages.map((page) => ({
    ...page,
    blocks: (page.blocks ?? []).map(repairBlockLayout),
  }));

  const existing = withRepairedLayouts.find(
    (page) => page.pageType === "job" || page.slug === JOB_TEMPLATE_SLUG,
  );
  if (existing) {
    return withRepairedLayouts.map((page) =>
      page.id === existing.id
        ? {
            ...page,
            pageType: "job" as const,
            slug: JOB_TEMPLATE_SLUG,
            visible: false,
            title: page.title || "Job page",
          }
        : page,
    );
  }

  const nextOrder =
    withRepairedLayouts.reduce((max, page) => Math.max(max, page.order), -1) + 1;
  const templateSource =
    preferTemplate &&
    (preferTemplate.pageType === "job" || preferTemplate.slug === JOB_TEMPLATE_SLUG)
      ? preferTemplate
      : createDefaultJobPage(nextOrder);

  return [
    ...withRepairedLayouts,
    {
      ...templateSource,
      id: templateSource.id || "job-template",
      slug: JOB_TEMPLATE_SLUG,
      title: templateSource.title || "Job page",
      icon: templateSource.icon || "briefcase",
      pageType: "job",
      visible: false,
      order: nextOrder,
      blocks: (templateSource.blocks ?? defaultJobPageBlocks()).map(repairBlockLayout),
    },
  ];
}

export function getJobTemplatePage(pages: CareerSitePage[]): CareerSitePage | null {
  return (
    pages.find((page) => page.pageType === "job") ??
    pages.find((page) => page.slug === JOB_TEMPLATE_SLUG) ??
    null
  );
}

export function createDefaultPages(): CareerSitePage[] {
  const pages: Array<Omit<CareerSitePage, "id" | "order"> & { id?: string }> = [
    {
      slug: "home",
      title: "Home",
      icon: "home",
      pageType: "home",
      visible: true,
      blocks: defaultHomeBlocks(),
    },
    {
      slug: "jobs",
      title: "Jobs",
      icon: "briefcase",
      pageType: "jobs",
      visible: true,
      blocks: defaultJobsBlocks(),
    },
    {
      id: "job-template",
      slug: JOB_TEMPLATE_SLUG,
      title: "Job page",
      icon: "briefcase",
      pageType: "job",
      visible: false,
      blocks: defaultJobPageBlocks(),
    },
    {
      slug: "divisions",
      title: "Divisions",
      icon: "grid",
      pageType: "custom",
      visible: true,
      blocks: defaultPlaceholderBlocks("Divisions"),
    },
    {
      slug: "departments",
      title: "Departments",
      icon: "layers",
      pageType: "custom",
      visible: true,
      blocks: defaultPlaceholderBlocks("Departments"),
    },
    {
      slug: "locations",
      title: "Locations",
      icon: "map-pin",
      pageType: "custom",
      visible: true,
      blocks: defaultPlaceholderBlocks("Locations"),
    },
    {
      slug: "people",
      title: "People",
      icon: "users",
      pageType: "custom",
      visible: true,
      blocks: defaultPlaceholderBlocks("People"),
    },
    {
      slug: "news",
      title: "Latest News",
      icon: "newspaper",
      pageType: "custom",
      visible: true,
      blocks: defaultPlaceholderBlocks("Latest News"),
    },
    {
      slug: "team-stories",
      title: "Team stories",
      icon: "message",
      pageType: "custom",
      visible: true,
      blocks: defaultPlaceholderBlocks("Team stories"),
    },
  ];

  return pages.map((page, index) => ({
    ...page,
    id: page.id ?? createId(),
    order: index,
  }));
}

export function stylesToCss(styles: BlockStyles): CSSProperties {
  const fontFamilyMap: Record<string, string> = {
    sans: "var(--font-geist-sans), system-ui, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    mono: "var(--font-geist-mono), monospace",
  };

  const fontSizeMap: Record<string, string> = {
    xs: "0.75rem",
    sm: "0.875rem",
    base: "1rem",
    lg: "1.125rem",
    xl: "1.25rem",
    "2xl": "1.5rem",
    "3xl": "1.875rem",
    "4xl": "2.25rem",
    "5xl": "3rem",
    "6xl": "3.75rem",
  };

  const fontWeightMap: Record<string, number> = {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  };

  return {
    fontFamily: styles.fontFamily ? fontFamilyMap[styles.fontFamily] : undefined,
    fontSize: styles.fontSize ? fontSizeMap[styles.fontSize] : undefined,
    fontWeight: styles.fontWeight ? fontWeightMap[styles.fontWeight] : undefined,
    fontStyle: styles.fontStyle,
    textAlign: styles.textAlign,
    color: styles.textColor,
    textShadow: styles.textShadow,
    lineHeight: styles.lineHeight,
    letterSpacing: styles.letterSpacing,
    textTransform: styles.textTransform,
    paddingTop: styles.paddingTop,
    paddingBottom: styles.paddingBottom,
    paddingLeft: styles.paddingLeft,
    paddingRight: styles.paddingRight,
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    maxWidth:
      styles.maxWidth === "none" ? "100%" : styles.maxWidth,
    width: styles.width,
    backgroundColor: styles.backgroundColor,
    backgroundImage: styles.backgroundImage
      ? `url(${styles.backgroundImage})`
      : undefined,
    backgroundSize: styles.backgroundSize,
    backgroundPosition: styles.backgroundPosition,
    backgroundAttachment: styles.backgroundAttachment,
    backgroundRepeat: styles.backgroundRepeat,
    borderRadius: styles.borderRadius,
    borderWidth: styles.borderWidth,
    borderColor: styles.borderColor,
    borderStyle: styles.borderStyle ?? (styles.borderWidth ? "solid" : undefined),
    minHeight: styles.minHeight,
    gap: styles.gap,
  };
}

/**
 * When a text block has a constrained width, map textAlign to horizontal
 * margins so the block itself sits left / center / right.
 */
export function textBlockAlignMargins(
  style: Pick<CSSProperties, "textAlign" | "width" | "maxWidth">,
): Pick<CSSProperties, "marginLeft" | "marginRight"> {
  const hasWidth =
    (typeof style.width === "string" &&
      style.width !== "" &&
      style.width !== "100%" &&
      style.width !== "auto") ||
    (typeof style.maxWidth === "string" &&
      style.maxWidth !== "" &&
      style.maxWidth !== "100%" &&
      style.maxWidth !== "none");

  if (!hasWidth) return {};

  if (style.textAlign === "center") {
    return { marginLeft: "auto", marginRight: "auto" };
  }
  if (style.textAlign === "right") {
    return { marginLeft: "auto", marginRight: 0 };
  }
  if (style.textAlign === "left") {
    return { marginLeft: 0, marginRight: "auto" };
  }
  return {};
}

/**
 * Resolve effective styles for a viewport.
 * Desktop base cascades down; tablet overrides apply on tablet+mobile;
 * mobile overrides win on mobile.
 */
export function resolveBlockStyles(
  block: Pick<CareerSiteBlock, "styles" | "stylesByViewport">,
  viewport: ViewportMode = "desktop",
): BlockStyles {
  const base = { ...(block.styles ?? {}) };
  if (viewport === "desktop") return base;

  const withTablet = {
    ...base,
    ...(block.stylesByViewport?.tablet ?? {}),
  };
  if (viewport === "tablet") return withTablet;

  return {
    ...withTablet,
    ...(block.stylesByViewport?.mobile ?? {}),
  };
}

/** Write a style key into the layer for the active viewport. */
export function applyStyleAtViewport(
  block: CareerSiteBlock,
  viewport: ViewportMode,
  key: keyof BlockStyles,
  value: string,
): Pick<CareerSiteBlock, "styles" | "stylesByViewport"> {
  if (viewport === "desktop") {
    return {
      styles: { ...(block.styles ?? {}), [key]: value },
      stylesByViewport: block.stylesByViewport,
    };
  }

  const layer = viewport;
  return {
    styles: block.styles,
    stylesByViewport: {
      ...(block.stylesByViewport ?? {}),
      [layer]: {
        ...(block.stylesByViewport?.[layer] ?? {}),
        [key]: value,
      },
    },
  };
}

/**
 * Resolve effective content for a viewport (desktop base + tablet + mobile).
 */
export function resolveBlockContent(
  block: Pick<CareerSiteBlock, "content" | "contentByViewport">,
  viewport: ViewportMode = "desktop",
): Record<string, unknown> {
  const base = { ...(block.content ?? {}) };
  if (viewport === "desktop") return base;

  const withTablet = {
    ...base,
    ...(block.contentByViewport?.tablet ?? {}),
  };
  if (viewport === "tablet") return withTablet;

  return {
    ...withTablet,
    ...(block.contentByViewport?.mobile ?? {}),
  };
}

export function isViewportContentKey(key: string): key is ViewportContentKey {
  return (VIEWPORT_CONTENT_KEYS as readonly string[]).includes(key);
}

function readStyleRecord(source: Record<string, unknown>, key: string): BlockStyles {
  const value = source[key];
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return { ...(value as BlockStyles) };
  }
  return {};
}

export type HeroTypographyPart =
  | "headingStyles"
  | "subheadingStyles"
  | "buttonStyles";

export function resolveHeroTypography(
  block: Pick<CareerSiteBlock, "content" | "contentByViewport">,
  part: HeroTypographyPart,
  viewport: ViewportMode = "desktop",
): BlockStyles {
  const base = readStyleRecord(block.content ?? {}, part);
  if (viewport === "desktop") return base;

  const tablet = readStyleRecord(block.contentByViewport?.tablet ?? {}, part);
  if (viewport === "tablet") return { ...base, ...tablet };

  const mobile = readStyleRecord(block.contentByViewport?.mobile ?? {}, part);
  return { ...base, ...tablet, ...mobile };
}

export function applyHeroTypographyStyle(
  block: CareerSiteBlock,
  viewport: ViewportMode,
  part: HeroTypographyPart,
  key: keyof BlockStyles,
  value: string,
): Pick<CareerSiteBlock, "content" | "contentByViewport"> {
  if (viewport === "desktop") {
    const nextPart = {
      ...readStyleRecord(block.content ?? {}, part),
      [key]: value,
    };
    return {
      content: { ...(block.content ?? {}), [part]: nextPart },
      contentByViewport: block.contentByViewport,
    };
  }

  const layer = block.contentByViewport?.[viewport] ?? {};
  const nextPart = {
    ...readStyleRecord(layer, part),
    [key]: value,
  };

  return {
    content: block.content,
    contentByViewport: {
      ...(block.contentByViewport ?? {}),
      [viewport]: {
        ...layer,
        [part]: nextPart,
      },
    },
  };
}

/** Write a layout content key into the layer for the active viewport. */
export function applyContentAtViewport(
  block: CareerSiteBlock,
  viewport: ViewportMode,
  key: string,
  value: unknown,
): Pick<CareerSiteBlock, "content" | "contentByViewport"> {
  if (viewport === "desktop" || !isViewportContentKey(key)) {
    return {
      content: { ...(block.content ?? {}), [key]: value },
      contentByViewport: block.contentByViewport,
    };
  }

  return {
    content: block.content,
    contentByViewport: {
      ...(block.contentByViewport ?? {}),
      [viewport]: {
        ...(block.contentByViewport?.[viewport] ?? {}),
        [key]: value,
      },
    },
  };
}

function cssPropertiesToDeclarations(
  css: CSSProperties,
  important = false,
): string {
  return Object.entries(css)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => {
      const prop = key.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
      return `${prop}:${String(value)}${important ? " !important" : ""}`;
    })
    .join(";");
}

/** Stable CSS class for a block's responsive style rules. */
export function blockStyleClassName(blockId: string): string {
  const safe = blockId.replace(/[^a-zA-Z0-9_-]/g, "");
  return `cs-block-${safe || "x"}`;
}

function columnsCss(count: number): string {
  return `grid-template-columns:repeat(${count},minmax(0,1fr))`;
}

/**
 * Desktop-first responsive CSS for style + layout (column count) overrides.
 * Override layers use !important so they win over desktop inline styles.
 */
export function buildResponsiveBlockCss(
  block: Pick<
    CareerSiteBlock,
    "id" | "styles" | "stylesByViewport" | "content" | "contentByViewport"
  > | Pick<CareerSiteBlock, "id" | "styles" | "stylesByViewport">,
): string {
  const selector = `.${blockStyleClassName(block.id)}`;
  const parts: string[] = [];

  const tabletStyles = block.stylesByViewport?.tablet;
  if (tabletStyles && Object.keys(tabletStyles).length > 0) {
    const tabletCss = cssPropertiesToDeclarations(
      stylesToCss(tabletStyles as BlockStyles),
      true,
    );
    if (tabletCss) {
      parts.push(
        `@media (max-width: ${VIEWPORT_BREAKPOINTS.tablet}px){${selector}{${tabletCss}}}`,
      );
    }
  }

  const mobileStyles = block.stylesByViewport?.mobile;
  if (mobileStyles && Object.keys(mobileStyles).length > 0) {
    const mobileCss = cssPropertiesToDeclarations(
      stylesToCss(mobileStyles as BlockStyles),
      true,
    );
    if (mobileCss) {
      parts.push(
        `@media (max-width: ${VIEWPORT_BREAKPOINTS.mobile}px){${selector}{${mobileCss}}}`,
      );
    }
  }

  const contentByViewport =
    "contentByViewport" in block ? block.contentByViewport : undefined;

  const tabletColumns = contentByViewport?.tablet?.columnCount;
  if (tabletColumns != null && Number(tabletColumns) > 0) {
    parts.push(
      `@media (max-width: ${VIEWPORT_BREAKPOINTS.tablet}px){${selector}{${columnsCss(Number(tabletColumns))} !important}}`,
    );
  }

  const mobileColumns = contentByViewport?.mobile?.columnCount;
  if (mobileColumns != null && Number(mobileColumns) > 0) {
    parts.push(
      `@media (max-width: ${VIEWPORT_BREAKPOINTS.mobile}px){${selector}{${columnsCss(Number(mobileColumns))} !important}}`,
    );
  }

  const heroPartSelectors: Record<HeroTypographyPart, string> = {
    headingStyles: `${selector} .career-hero-heading`,
    subheadingStyles: `${selector} .career-hero-subheading`,
    buttonStyles: `${selector} .career-hero-button`,
  };

  for (const part of Object.keys(heroPartSelectors) as HeroTypographyPart[]) {
    const tabletPart = contentByViewport?.tablet?.[part];
    if (tabletPart && typeof tabletPart === "object" && !Array.isArray(tabletPart)) {
      const tabletCss = cssPropertiesToDeclarations(
        stylesToCss(tabletPart as BlockStyles),
        true,
      );
      if (tabletCss) {
        parts.push(
          `@media (max-width: ${VIEWPORT_BREAKPOINTS.tablet}px){${heroPartSelectors[part]}{${tabletCss}}}`,
        );
      }
    }

    const mobilePart = contentByViewport?.mobile?.[part];
    if (mobilePart && typeof mobilePart === "object" && !Array.isArray(mobilePart)) {
      const mobileCss = cssPropertiesToDeclarations(
        stylesToCss(mobilePart as BlockStyles),
        true,
      );
      if (mobileCss) {
        parts.push(
          `@media (max-width: ${VIEWPORT_BREAKPOINTS.mobile}px){${heroPartSelectors[part]}{${mobileCss}}}`,
        );
      }
    }
  }

  return parts.join("");
}

export function collectResponsiveBlocksCss(blocks: CareerSiteBlock[]): string {
  return blocks
    .map((block) => {
      const self = buildResponsiveBlockCss(block);
      const nested = block.children?.length
        ? collectResponsiveBlocksCss(block.children)
        : "";
      return `${self}${nested}`;
    })
    .join("");
}

export function hasViewportStyleOverrides(
  block: Pick<CareerSiteBlock, "stylesByViewport" | "contentByViewport">,
): boolean {
  const tablet = block.stylesByViewport?.tablet;
  const mobile = block.stylesByViewport?.mobile;
  const tabletContent = block.contentByViewport?.tablet;
  const mobileContent = block.contentByViewport?.mobile;
  return Boolean(
    (tablet && Object.keys(tablet).length > 0) ||
      (mobile && Object.keys(mobile).length > 0) ||
      (tabletContent && Object.keys(tabletContent).length > 0) ||
      (mobileContent && Object.keys(mobileContent).length > 0),
  );
}

export const CONTAINER_BLOCK_TYPES = ["section", "columns"] as const satisfies readonly BlockType[];

export function canBlockHoldChildren(type: BlockType): boolean {
  return (CONTAINER_BLOCK_TYPES as readonly string[]).includes(type);
}

export function countBlocksInTree(blocks: CareerSiteBlock[]): number {
  return blocks.reduce(
    (sum, block) => sum + 1 + (block.children ? countBlocksInTree(block.children) : 0),
    0,
  );
}

export function flattenBlockIds(blocks: CareerSiteBlock[]): string[] {
  const ids: string[] = [];

  for (const block of blocks) {
    ids.push(block.id);
    if (block.children?.length) {
      ids.push(...flattenBlockIds(block.children));
    }
  }

  return ids;
}

export function getBlockInsertParentId(
  blocks: CareerSiteBlock[],
  selectedBlockId: string | null,
): string | null {
  if (!selectedBlockId) return null;

  const selected = findBlockById(blocks, selectedBlockId);
  if (!selected || !canBlockHoldChildren(selected.type)) {
    return null;
  }

  return selectedBlockId;
}

export function getBlockLabel(block: CareerSiteBlock): string {
  if (block.label?.trim()) return block.label.trim();

  const content = block.content ?? {};

  switch (block.type) {
    case "heading":
      return String(content.text ?? "Heading").slice(0, 48);
    case "paragraph":
      return String(content.text ?? "Paragraph").slice(0, 48);
    case "hero":
      return String(content.heading ?? "Hero").slice(0, 48);
    case "button":
      return String(content.label ?? "Button").slice(0, 48);
    case "banner":
      return String(content.text ?? "Banner").slice(0, 48);
    case "card":
      return String(content.title ?? "Card").slice(0, 48);
    case "image":
      return String(content.alt ?? "Image").slice(0, 48);
    case "jobs-list":
      return String(content.heading ?? "Jobs list").slice(0, 48);
    case "job-hero":
      return "Job hero";
    case "job-description":
      return String(content.heading ?? "Job description").slice(0, 48);
    case "job-meta":
      return "Job details";
    case "job-requirements":
      return String(content.heading ?? "Requirements").slice(0, 48);
    case "job-apply":
      return String(content.heading ?? "Apply form").slice(0, 48);
    default:
      return block.type
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
  }
}

export function findBlockParentId(
  blocks: CareerSiteBlock[],
  blockId: string,
  parentId: string | null = null,
): string | null {
  for (const block of blocks) {
    if (block.id === blockId) return parentId;
    if (block.children?.length) {
      const found = findBlockParentId(block.children, blockId, block.id);
      if (found !== null) return found;
    }
  }
  return null;
}

export function findBlockById(
  blocks: CareerSiteBlock[],
  blockId: string,
): CareerSiteBlock | null {
  for (const block of blocks) {
    if (block.id === blockId) return block;
    if (block.children) {
      const found = findBlockById(block.children, blockId);
      if (found) return found;
    }
  }
  return null;
}

export function duplicateBlockInTree(
  blocks: CareerSiteBlock[],
  blockId: string,
): { blocks: CareerSiteBlock[]; duplicatedId: string | null } {
  const rootIndex = blocks.findIndex((block) => block.id === blockId);
  if (rootIndex !== -1) {
    const duplicate = cloneBlockTree(blocks[rootIndex]);
    const next = [...blocks];
    next.splice(rootIndex + 1, 0, duplicate);
    return { blocks: next, duplicatedId: duplicate.id };
  }

  let duplicatedId: string | null = null;

  const nextBlocks = blocks.map((block) => {
    if (!block.children?.length) return block;

    const childIndex = block.children.findIndex((child) => child.id === blockId);
    if (childIndex !== -1) {
      const duplicate = cloneBlockTree(block.children[childIndex]);
      duplicatedId = duplicate.id;
      const children = [...block.children];
      children.splice(childIndex + 1, 0, duplicate);
      return { ...block, children };
    }

    const nested = duplicateBlockInTree(block.children, blockId);
    if (nested.duplicatedId) {
      duplicatedId = nested.duplicatedId;
    }

    return nested.blocks === block.children
      ? block
      : { ...block, children: nested.blocks };
  });

  return { blocks: nextBlocks, duplicatedId };
}

export function updateBlockInTree(
  blocks: CareerSiteBlock[],
  blockId: string,
  updater: (block: CareerSiteBlock) => CareerSiteBlock,
): CareerSiteBlock[] {
  return blocks.map((block) => {
    if (block.id === blockId) {
      return updater(block);
    }
    if (block.children) {
      return {
        ...block,
        children: updateBlockInTree(block.children, blockId, updater),
      };
    }
    return block;
  });
}

export function removeBlockFromTree(
  blocks: CareerSiteBlock[],
  blockId: string,
): CareerSiteBlock[] {
  return blocks
    .filter((block) => block.id !== blockId)
    .map((block) =>
      block.children
        ? { ...block, children: removeBlockFromTree(block.children, blockId) }
        : block,
    );
}

export function insertBlockInTree(
  blocks: CareerSiteBlock[],
  parentId: string | null,
  block: CareerSiteBlock,
  index?: number,
): CareerSiteBlock[] {
  if (!parentId) {
    const next = [...blocks];
    const insertAt = index ?? next.length;
    next.splice(insertAt, 0, block);
    return next;
  }

  return blocks.map((item) => {
    if (item.id === parentId) {
      const children = [...(item.children ?? [])];
      const insertAt = index ?? children.length;
      children.splice(insertAt, 0, block);
      return { ...item, children };
    }
    if (item.children) {
      return {
        ...item,
        children: insertBlockInTree(item.children, parentId, block, index),
      };
    }
    return item;
  });
}

export function moveBlockInTree(
  blocks: CareerSiteBlock[],
  activeId: string,
  overId: string,
): CareerSiteBlock[] {
  const activeIndex = blocks.findIndex((b) => b.id === activeId);
  const overIndex = blocks.findIndex((b) => b.id === overId);

  if (activeIndex !== -1 && overIndex !== -1) {
    const next = [...blocks];
    const [removed] = next.splice(activeIndex, 1);
    next.splice(overIndex, 0, removed);
    return next;
  }

  return blocks.map((block) => {
    if (block.children) {
      const childActive = block.children.findIndex((b) => b.id === activeId);
      const childOver = block.children.findIndex((b) => b.id === overId);
      if (childActive !== -1 && childOver !== -1) {
        const children = [...block.children];
        const [removed] = children.splice(childActive, 1);
        children.splice(childOver, 0, removed);
        return { ...block, children };
      }
      return {
        ...block,
        children: moveBlockInTree(block.children, activeId, overId),
      };
    }
    return block;
  });
}
