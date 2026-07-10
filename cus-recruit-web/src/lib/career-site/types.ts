export const FONT_FAMILIES = ["sans", "serif", "mono"] as const;
export type FontFamily = (typeof FONT_FAMILIES)[number];

export const FONT_SIZES = [
  "xs",
  "sm",
  "base",
  "lg",
  "xl",
  "2xl",
  "3xl",
  "4xl",
  "5xl",
  "6xl",
] as const;
export type FontSize = (typeof FONT_SIZES)[number];

export const FONT_WEIGHTS = [
  "normal",
  "medium",
  "semibold",
  "bold",
  "extrabold",
] as const;
export type FontWeight = (typeof FONT_WEIGHTS)[number];

export const TEXT_ALIGNS = ["left", "center", "right"] as const;
export type TextAlign = (typeof TEXT_ALIGNS)[number];

export const HEADING_LEVELS = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;
export type HeadingLevel = (typeof HEADING_LEVELS)[number];

export const BLOCK_TYPES = [
  "section",
  "hero",
  "heading",
  "paragraph",
  "button",
  "image",
  "jobs-list",
  "divider",
  "columns",
  "banner",
  "spacer",
  "card",
] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

export const PAGE_TYPES = ["home", "jobs", "custom", "system"] as const;
export type PageType = (typeof PAGE_TYPES)[number];

export const CAREER_SITE_STATUSES = ["draft", "published"] as const;
export type CareerSiteStatus = (typeof CAREER_SITE_STATUSES)[number];

export const VIEWPORT_MODES = ["desktop", "tablet", "mobile"] as const;
export type ViewportMode = (typeof VIEWPORT_MODES)[number];

export interface BlockStyles {
  fontFamily?: FontFamily;
  fontSize?: FontSize;
  fontWeight?: FontWeight;
  fontStyle?: "normal" | "italic";
  textAlign?: TextAlign;
  textColor?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
  paddingTop?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  paddingRight?: string;
  marginTop?: string;
  marginBottom?: string;
  maxWidth?: string;
  width?: string;
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundSize?: "cover" | "contain" | "auto";
  backgroundPosition?: string;
  borderRadius?: string;
  borderWidth?: string;
  borderColor?: string;
  borderStyle?: "solid" | "dashed" | "none";
  minHeight?: string;
  gap?: string;
}

export interface CareerSiteBlock {
  id: string;
  type: BlockType;
  label?: string;
  content: Record<string, unknown>;
  styles: BlockStyles;
  children?: CareerSiteBlock[];
}

export interface CareerSitePage {
  id: string;
  slug: string;
  title: string;
  icon: string;
  pageType: PageType;
  blocks: CareerSiteBlock[];
  visible: boolean;
  order: number;
}

export interface CareerSiteTheme {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  headingFont: FontFamily;
  bodyFont: FontFamily;
  logoUrl: string;
  logoAlt: string;
}

export interface CareerSiteSnapshot {
  pages: CareerSitePage[];
  theme: CareerSiteTheme;
  updatedAt: string;
}

export interface CareerSite {
  id: string;
  tenantId: string;
  status: CareerSiteStatus;
  hasUnpublishedChanges: boolean;
  draft: CareerSiteSnapshot;
  published: CareerSiteSnapshot | null;
}

export interface PublishedJobSummary {
  id: string;
  slug: string;
  title: string;
  team: string;
  location: string;
  workType: string;
}
