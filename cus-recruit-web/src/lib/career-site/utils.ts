import type { CSSProperties } from "react";

import type { BlockStyles, BlockType, CareerSiteBlock, CareerSitePage, CareerSiteTheme } from "@/lib/career-site/types";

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
  };
}

const BLOCK_DEFAULTS: Record<
  CareerSiteBlock["type"],
  { content: Record<string, unknown>; styles: BlockStyles }
> = {
  section: {
    content: { fullWidth: false },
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
};

function cloneBlockTree(block: CareerSiteBlock): CareerSiteBlock {
  return {
    ...block,
    id: createId(),
    content: { ...block.content },
    styles: { ...block.styles },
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

export function createDefaultPages(): CareerSitePage[] {
  const pages: Array<Omit<CareerSitePage, "id" | "order">> = [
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
    id: createId(),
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
    lineHeight: styles.lineHeight,
    letterSpacing: styles.letterSpacing,
    textTransform: styles.textTransform,
    paddingTop: styles.paddingTop,
    paddingBottom: styles.paddingBottom,
    paddingLeft: styles.paddingLeft,
    paddingRight: styles.paddingRight,
    marginTop: styles.marginTop,
    marginBottom: styles.marginBottom,
    maxWidth: styles.maxWidth,
    width: styles.width,
    backgroundColor: styles.backgroundColor,
    backgroundImage: styles.backgroundImage
      ? `url(${styles.backgroundImage})`
      : undefined,
    backgroundSize: styles.backgroundSize,
    backgroundPosition: styles.backgroundPosition,
    borderRadius: styles.borderRadius,
    borderWidth: styles.borderWidth,
    borderColor: styles.borderColor,
    borderStyle: styles.borderStyle ?? (styles.borderWidth ? "solid" : undefined),
    minHeight: styles.minHeight,
    gap: styles.gap,
  };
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
