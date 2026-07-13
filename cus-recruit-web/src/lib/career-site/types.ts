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
  "job-hero",
  "job-description",
  "job-meta",
  "job-requirements",
  "job-apply",
] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

export const PAGE_TYPES = ["home", "jobs", "job", "custom", "system"] as const;
export type PageType = (typeof PAGE_TYPES)[number];

export const JOB_TEMPLATE_SLUG = "__job__";

export const CAREER_SITE_STATUSES = ["draft", "published"] as const;
export type CareerSiteStatus = (typeof CAREER_SITE_STATUSES)[number];

export const VIEWPORT_MODES = ["desktop", "tablet", "mobile"] as const;
export type ViewportMode = (typeof VIEWPORT_MODES)[number];

/** max-width breakpoints (px) for tablet/mobile style overrides. Desktop is the base. */
export const VIEWPORT_BREAKPOINTS = {
  tablet: 768,
  mobile: 480,
} as const;

export const BACKGROUND_SIZES = [
  "cover",
  "contain",
  "auto",
  "100% 100%",
  "100% auto",
  "auto 100%",
] as const;

export const BACKGROUND_POSITIONS = [
  "center",
  "top",
  "bottom",
  "left",
  "right",
  "center top",
  "center bottom",
  "left center",
  "right center",
  "left top",
  "right top",
  "left bottom",
  "right bottom",
] as const;

export const BACKGROUND_ATTACHMENTS = ["scroll", "fixed", "local"] as const;

export const BACKGROUND_REPEATS = [
  "no-repeat",
  "repeat",
  "repeat-x",
  "repeat-y",
  "space",
  "round",
] as const;

/** Blocks that support a configurable background image. */
export const BACKGROUND_IMAGE_BLOCK_TYPES = [
  "section",
  "columns",
  "hero",
  "job-hero",
  "card",
  "banner",
  "spacer",
] as const;

export const TEXT_SHADOW_PRESETS = [
  { label: "None", value: "" },
  { label: "Soft", value: "0 1px 2px rgba(0,0,0,0.25)" },
  { label: "Medium", value: "0 2px 8px rgba(0,0,0,0.35)" },
  { label: "Strong", value: "0 4px 16px rgba(0,0,0,0.5)" },
  { label: "Glow light", value: "0 0 12px rgba(255,255,255,0.55)" },
  { label: "Glow dark", value: "0 0 14px rgba(0,0,0,0.55)" },
  { label: "Hard offset", value: "2px 2px 0 rgba(0,0,0,0.45)" },
] as const;

export const TEXT_STYLE_BLOCK_TYPES = [
  "heading",
  "paragraph",
  "button",
  "banner",
  "card",
  "hero",
  "job-hero",
] as const;

export interface BlockStyles {
  fontFamily?: FontFamily;
  fontSize?: FontSize;
  fontWeight?: FontWeight;
  fontStyle?: "normal" | "italic";
  textAlign?: TextAlign;
  textColor?: string;
  textShadow?: string;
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
  backgroundSize?: string;
  backgroundPosition?: string;
  backgroundAttachment?: "scroll" | "fixed" | "local";
  backgroundRepeat?: "no-repeat" | "repeat" | "repeat-x" | "repeat-y" | "space" | "round";
  borderRadius?: string;
  borderWidth?: string;
  borderColor?: string;
  borderStyle?: "solid" | "dashed" | "none";
  minHeight?: string;
  gap?: string;
}

/** Per-breakpoint overrides layered on top of desktop `styles`. */
export interface BlockStylesByViewport {
  tablet?: Partial<BlockStyles>;
  mobile?: Partial<BlockStyles>;
}

/** Per-breakpoint content overrides (layout props like column count). */
export interface BlockContentByViewport {
  tablet?: Record<string, unknown>;
  mobile?: Record<string, unknown>;
}

/** Content keys that can differ per viewport. */
export const VIEWPORT_CONTENT_KEYS = [
  "columnCount",
  "headingStyles",
  "subheadingStyles",
  "buttonStyles",
] as const;
export type ViewportContentKey = (typeof VIEWPORT_CONTENT_KEYS)[number];

export interface CareerSiteBlock {
  id: string;
  type: BlockType;
  label?: string;
  content: Record<string, unknown>;
  styles: BlockStyles;
  stylesByViewport?: BlockStylesByViewport;
  contentByViewport?: BlockContentByViewport;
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
  /** Global site chrome — applies on every public page */
  showHeader: boolean;
  showNav: boolean;
  headerSticky: boolean;
  showFooter: boolean;
  footerText: string;
  footerShowPrivacy: boolean;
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

/** Full job payload for dynamic job-template blocks (public + builder preview). */
export interface CareerJobContext {
  id: string;
  slug: string;
  title: string;
  description: string;
  salaryRange: string;
  location: string;
  team: string;
  workType: string;
  employmentType: string;
  recruiter: string;
  requirementTags: string[];
  settings?: import("@/lib/job-settings").JobSettings;
}

export const SAMPLE_CAREER_JOB: CareerJobContext = {
  id: "sample",
  slug: "account-manager",
  title: "Account Manager",
  description:
    "We are looking for an Account Manager who thrives on building lasting client relationships and driving mutual growth.\n\nYou will own a portfolio of accounts, partner with internal teams, and help customers get the most out of our product.",
  salaryRange: "Competitive",
  location: "Remote",
  team: "Account Management",
  workType: "remote",
  employmentType: "full-time",
  recruiter: "Hiring Manager",
  requirementTags: [
    "3+ years in account management or customer success",
    "Excellent written and verbal communication",
    "Comfortable working cross-functionally",
  ],
};
