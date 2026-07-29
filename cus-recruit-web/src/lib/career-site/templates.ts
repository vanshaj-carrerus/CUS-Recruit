import type {
  BlockType,
  CareerSiteBlock,
  CareerSitePage,
  PageType,
} from "@/lib/career-site/types";
import { JOB_TEMPLATE_SLUG } from "@/lib/career-site/types";
import { createBlock, createId, defaultJobPageBlocks } from "@/lib/career-site/utils";

export type PageTemplateId =
  | "blank"
  | "home"
  | "about"
  | "people"
  | "contact"
  | "jobs"
  | "job-detail";

export type SectionTemplateId =
  | "hero-impact"
  | "values-grid"
  | "team-grid"
  | "stats-row"
  | "cta-banner"
  | "jobs-listing"
  | "faq-split"
  | "contact-split"
  | "story-section"
  | "perks-list";

export interface PageTemplateMeta {
  id: PageTemplateId;
  title: string;
  description: string;
  icon: string;
  defaultTitle: string;
  defaultSlug: string;
  pageType: PageType;
  accent: string;
  /** Only one of this system type should exist */
  uniqueKey?: "home" | "jobs" | "job";
}

export interface SectionTemplateMeta {
  id: SectionTemplateId;
  title: string;
  description: string;
  category: "Sections" | "Content" | "Jobs";
  accent: string;
}

export const PAGE_TEMPLATES: PageTemplateMeta[] = [
  {
    id: "home",
    title: "Homepage",
    description: "Hero, values, and a strong first impression for candidates.",
    icon: "⌂",
    defaultTitle: "Home",
    defaultSlug: "home",
    pageType: "home",
    accent: "from-violet-500/25 to-fuchsia-500/10",
    uniqueKey: "home",
  },
  {
    id: "about",
    title: "About",
    description: "Company story, mission, and culture highlights.",
    icon: "◎",
    defaultTitle: "About",
    defaultSlug: "about",
    pageType: "custom",
    accent: "from-sky-500/25 to-cyan-500/10",
  },
  {
    id: "people",
    title: "People",
    description: "Team grid and leadership spotlight for culture pages.",
    icon: "👥",
    defaultTitle: "People",
    defaultSlug: "people",
    pageType: "custom",
    accent: "from-emerald-500/25 to-teal-500/10",
  },
  {
    id: "contact",
    title: "Contact",
    description: "Reach-out section with location and inquiry CTA.",
    icon: "✉",
    defaultTitle: "Contact",
    defaultSlug: "contact",
    pageType: "custom",
    accent: "from-amber-500/25 to-orange-500/10",
  },
  {
    id: "jobs",
    title: "Jobs",
    description: "Open roles list with intro copy for your careers hub.",
    icon: "💼",
    defaultTitle: "Jobs",
    defaultSlug: "jobs",
    pageType: "jobs",
    accent: "from-blue-500/25 to-indigo-500/10",
    uniqueKey: "jobs",
  },
  {
    id: "job-detail",
    title: "Job detail",
    description: "Template used for every published role page.",
    icon: "◆",
    defaultTitle: "Job page",
    defaultSlug: JOB_TEMPLATE_SLUG,
    pageType: "job",
    accent: "from-rose-500/25 to-pink-500/10",
    uniqueKey: "job",
  },
  {
    id: "blank",
    title: "Blank page",
    description: "Start empty and build from scratch with sections.",
    icon: "◻",
    defaultTitle: "New page",
    defaultSlug: "page",
    pageType: "custom",
    accent: "from-white/10 to-white/5",
  },
];

export const SECTION_TEMPLATES: SectionTemplateMeta[] = [
  {
    id: "hero-impact",
    title: "Impact hero",
    description: "Full-width hero with headline, subcopy, and CTA.",
    category: "Sections",
    accent: "from-violet-500/30 to-transparent",
  },
  {
    id: "values-grid",
    title: "Values grid",
    description: "Three-card values / benefits layout.",
    category: "Sections",
    accent: "from-sky-500/30 to-transparent",
  },
  {
    id: "team-grid",
    title: "Team grid",
    description: "People cards in a responsive column layout.",
    category: "Sections",
    accent: "from-emerald-500/30 to-transparent",
  },
  {
    id: "stats-row",
    title: "Stats row",
    description: "Highlight key hiring metrics in three columns.",
    category: "Sections",
    accent: "from-amber-500/30 to-transparent",
  },
  {
    id: "cta-banner",
    title: "CTA banner",
    description: "Dark call-to-action band to drive applications.",
    category: "Sections",
    accent: "from-fuchsia-500/30 to-transparent",
  },
  {
    id: "story-section",
    title: "Story section",
    description: "Heading + long-form narrative for about pages.",
    category: "Content",
    accent: "from-cyan-500/25 to-transparent",
  },
  {
    id: "faq-split",
    title: "FAQ / info cards",
    description: "Two-column cards for common candidate questions.",
    category: "Content",
    accent: "from-indigo-500/25 to-transparent",
  },
  {
    id: "contact-split",
    title: "Contact split",
    description: "Location card beside a light content panel.",
    category: "Content",
    accent: "from-orange-500/25 to-transparent",
  },
  {
    id: "perks-list",
    title: "Perks list",
    description: "Centered benefits list for culture or job pages.",
    category: "Content",
    accent: "from-teal-500/25 to-transparent",
  },
  {
    id: "jobs-listing",
    title: "Jobs listing",
    description: "Intro copy plus live open-roles list block.",
    category: "Jobs",
    accent: "from-blue-500/30 to-transparent",
  },
];

export const ELEMENT_BLOCKS: {
  type: BlockType;
  title: string;
  description: string;
  category: "Layout" | "Content" | "Media" | "Jobs";
}[] = [
  { type: "section", title: "Section", description: "Container for nested blocks", category: "Layout" },
  { type: "hero", title: "Hero", description: "Large header with CTA", category: "Layout" },
  { type: "columns", title: "Columns", description: "Multi-column layout", category: "Layout" },
  { type: "spacer", title: "Spacer", description: "Vertical breathing room", category: "Layout" },
  { type: "divider", title: "Divider", description: "Subtle horizontal rule", category: "Layout" },
  { type: "heading", title: "Heading", description: "Section title text", category: "Content" },
  { type: "paragraph", title: "Paragraph", description: "Body copy", category: "Content" },
  { type: "button", title: "Button", description: "Call-to-action link", category: "Content" },
  { type: "card", title: "Card", description: "Title and body card", category: "Content" },
  { type: "banner", title: "Banner", description: "Promotional strip", category: "Content" },
  { type: "image", title: "Image", description: "Photo or illustration", category: "Media" },
  { type: "jobs-list", title: "Jobs list", description: "Published open roles", category: "Jobs" },
  { type: "job-hero", title: "Job hero", description: "Role title header", category: "Jobs" },
  { type: "job-description", title: "Job description", description: "Role overview", category: "Jobs" },
  { type: "job-meta", title: "Job details", description: "Location, type, salary", category: "Jobs" },
  { type: "job-requirements", title: "Requirements", description: "Must-have list", category: "Jobs" },
  { type: "job-apply", title: "Apply form", description: "Application form", category: "Jobs" },
];

function sectionShell(
  children: CareerSiteBlock[],
  styles: CareerSiteBlock["styles"] = {},
  content: CareerSiteBlock["content"] = {},
): CareerSiteBlock {
  return createBlock("section", {
    content,
    children,
    styles: {
      paddingTop: "72px",
      paddingBottom: "72px",
      paddingLeft: "24px",
      paddingRight: "24px",
      maxWidth: "1100px",
      ...styles,
    },
  });
}

export function buildSectionTemplate(id: SectionTemplateId): CareerSiteBlock[] {
  switch (id) {
    case "hero-impact":
      return [
        createBlock("hero", {
          content: {
            heading: "Build what’s next with us",
            subheading:
              "Join a team that cares about craft, people, and meaningful work. Explore open roles and find your next chapter.",
            ctaLabel: "View open roles",
            ctaHref: "/jobs",
            showCta: true,
            overlayOpacity: 0.45,
          },
          styles: {
            paddingTop: "120px",
            paddingBottom: "120px",
            textAlign: "center",
            minHeight: "520px",
          },
        }),
      ];
    case "values-grid":
      return [
        sectionShell(
          [
            createBlock("heading", {
              content: { text: "Why you’ll love it here", level: "h2" },
              styles: {
                textAlign: "center",
                fontSize: "3xl",
                fontWeight: "semibold",
                marginBottom: "12px",
              },
            }),
            createBlock("paragraph", {
              content: {
                text: "A few reasons candidates choose us — edit these cards to match your culture.",
              },
              styles: {
                textAlign: "center",
                maxWidth: "560px",
                marginBottom: "36px",
                textColor: "#64748b",
              },
            }),
            createBlock("columns", {
              content: { columnCount: 3 },
              styles: { gap: "20px" },
              children: [
                createBlock("card", {
                  content: {
                    title: "Growth",
                    body: "Mentorship, learning budgets, and clear paths to level up.",
                  },
                }),
                createBlock("card", {
                  content: {
                    title: "Impact",
                    body: "Ship work that matters for customers and your career.",
                  },
                }),
                createBlock("card", {
                  content: {
                    title: "Belonging",
                    body: "Inclusive teams where every voice is valued.",
                  },
                }),
              ],
            }),
          ],
          { backgroundColor: "#f8fafc" },
        ),
      ];
    case "team-grid":
      return [
        sectionShell(
          [
            createBlock("heading", {
              content: { text: "Meet the team", level: "h2" },
              styles: {
                textAlign: "center",
                fontSize: "3xl",
                fontWeight: "semibold",
                marginBottom: "12px",
              },
            }),
            createBlock("paragraph", {
              content: {
                text: "The people behind the product. Replace names and bios with your own.",
              },
              styles: {
                textAlign: "center",
                maxWidth: "520px",
                marginBottom: "36px",
                textColor: "#64748b",
              },
            }),
            createBlock("columns", {
              content: { columnCount: 3 },
              styles: { gap: "20px" },
              children: [
                createBlock("card", {
                  content: { title: "Alex Morgan", body: "Head of Talent" },
                  styles: { textAlign: "center" },
                }),
                createBlock("card", {
                  content: { title: "Jordan Lee", body: "Engineering Lead" },
                  styles: { textAlign: "center" },
                }),
                createBlock("card", {
                  content: { title: "Sam Rivera", body: "People Partner" },
                  styles: { textAlign: "center" },
                }),
              ],
            }),
          ],
          { backgroundColor: "#ffffff" },
        ),
      ];
    case "stats-row":
      return [
        sectionShell(
          [
            createBlock("columns", {
              content: { columnCount: 3 },
              styles: { gap: "24px" },
              children: [
                createBlock("card", {
                  content: { title: "40+", body: "Open roles worldwide" },
                  styles: {
                    textAlign: "center",
                    backgroundColor: "transparent",
                    borderWidth: "0",
                  },
                }),
                createBlock("card", {
                  content: { title: "12", body: "Countries hiring" },
                  styles: {
                    textAlign: "center",
                    backgroundColor: "transparent",
                    borderWidth: "0",
                  },
                }),
                createBlock("card", {
                  content: { title: "95%", body: "Would recommend us" },
                  styles: {
                    textAlign: "center",
                    backgroundColor: "transparent",
                    borderWidth: "0",
                  },
                }),
              ],
            }),
          ],
          {
            backgroundColor: "#0f172a",
            textColor: "#ffffff",
            paddingTop: "56px",
            paddingBottom: "56px",
          },
        ),
      ];
    case "cta-banner":
      return [
        sectionShell(
          [
            createBlock("heading", {
              content: { text: "Ready to apply?", level: "h2" },
              styles: {
                textAlign: "center",
                fontSize: "3xl",
                fontWeight: "semibold",
                textColor: "#ffffff",
                marginBottom: "12px",
              },
            }),
            createBlock("paragraph", {
              content: {
                text: "Browse open roles and take the next step in your career.",
              },
              styles: {
                textAlign: "center",
                textColor: "#cbd5e1",
                marginBottom: "24px",
                maxWidth: "480px",
              },
            }),
            createBlock("button", {
              content: { label: "See jobs", href: "/jobs" },
              styles: { textAlign: "center" },
            }),
          ],
          {
            backgroundColor: "#111827",
            textAlign: "center",
            paddingTop: "64px",
            paddingBottom: "64px",
            maxWidth: "100%",
          },
          { fullWidth: true },
        ),
      ];
    case "story-section":
      return [
        sectionShell(
          [
            createBlock("heading", {
              content: { text: "Our story", level: "h2" },
              styles: { fontSize: "3xl", fontWeight: "semibold", marginBottom: "16px" },
            }),
            createBlock("paragraph", {
              content: {
                text: "Share how the company started, what you believe in, and where you’re headed. Candidates want to feel the mission — not just the job description.",
              },
              styles: { maxWidth: "680px", lineHeight: "1.8", textColor: "#475569" },
            }),
          ],
          { maxWidth: "800px", backgroundColor: "#ffffff" },
        ),
      ];
    case "faq-split":
      return [
        sectionShell(
          [
            createBlock("heading", {
              content: { text: "Good to know", level: "h2" },
              styles: {
                textAlign: "center",
                fontSize: "3xl",
                fontWeight: "semibold",
                marginBottom: "28px",
              },
            }),
            createBlock("columns", {
              content: { columnCount: 2 },
              styles: { gap: "20px" },
              children: [
                createBlock("card", {
                  content: {
                    title: "Remote & hybrid",
                    body: "Explain how your teams work across locations and time zones.",
                  },
                }),
                createBlock("card", {
                  content: {
                    title: "Interview process",
                    body: "Outline steps so candidates know what to expect.",
                  },
                }),
              ],
            }),
          ],
          { backgroundColor: "#f8fafc" },
        ),
      ];
    case "contact-split":
      return [
        sectionShell(
          [
            createBlock("columns", {
              content: { columnCount: 2 },
              styles: { gap: "0" },
              children: [
                createBlock("card", {
                  content: {
                    title: "Visit us",
                    body: "Add your HQ address, recruiting email, or LinkedIn hiring page.",
                  },
                  styles: {
                    backgroundColor: "#111111",
                    textColor: "#ffffff",
                    borderWidth: "0",
                    borderRadius: "0",
                    paddingTop: "48px",
                    paddingBottom: "48px",
                    paddingLeft: "36px",
                    paddingRight: "36px",
                    minHeight: "240px",
                  },
                }),
                createBlock("card", {
                  content: {
                    title: "Say hello",
                    body: "We’re always happy to chat about careers, partnerships, and openings.",
                  },
                  styles: {
                    backgroundColor: "#e2e8f0",
                    textColor: "#334155",
                    borderWidth: "0",
                    borderRadius: "0",
                    paddingTop: "48px",
                    paddingBottom: "48px",
                    paddingLeft: "36px",
                    paddingRight: "36px",
                    minHeight: "240px",
                  },
                }),
              ],
            }),
          ],
          {
            paddingTop: "0",
            paddingBottom: "0",
            paddingLeft: "0",
            paddingRight: "0",
            maxWidth: "100%",
            backgroundColor: "transparent",
          },
          { fullWidth: true },
        ),
      ];
    case "perks-list":
      return [
        sectionShell(
          [
            createBlock("heading", {
              content: { text: "Perks & benefits", level: "h2" },
              styles: {
                textAlign: "center",
                fontSize: "3xl",
                fontWeight: "semibold",
                marginBottom: "20px",
              },
            }),
            createBlock("paragraph", {
              content: {
                text: "• Competitive pay and equity\n• Flexible hours and remote options\n• Health coverage and wellness stipend\n• Learning budget\n• Generous PTO",
              },
              styles: {
                textAlign: "center",
                lineHeight: "2",
                maxWidth: "480px",
                textColor: "#404040",
              },
            }),
          ],
          { backgroundColor: "#ffffff", textAlign: "center" },
        ),
      ];
    case "jobs-listing":
      return [
        sectionShell(
          [
            createBlock("heading", {
              content: { text: "Open roles", level: "h1" },
              styles: { fontSize: "4xl", marginBottom: "8px" },
            }),
            createBlock("paragraph", {
              content: {
                text: "Explore current opportunities and apply directly through our career portal.",
              },
              styles: { marginBottom: "28px", textColor: "#64748b" },
            }),
            createBlock("jobs-list"),
          ],
          { maxWidth: "900px", backgroundColor: "#ffffff" },
        ),
      ];
    default:
      return [createBlock("section")];
  }
}

export function buildPageTemplateBlocks(id: PageTemplateId): CareerSiteBlock[] {
  switch (id) {
    case "blank":
      return [];
    case "home":
      return [
        ...buildSectionTemplate("hero-impact"),
        ...buildSectionTemplate("values-grid"),
        ...buildSectionTemplate("stats-row"),
        ...buildSectionTemplate("cta-banner"),
      ];
    case "about":
      return [
        createBlock("hero", {
          content: {
            heading: "About us",
            subheading: "Who we are, what we build, and why it matters.",
            showCta: false,
            overlayOpacity: 0.4,
          },
          styles: {
            paddingTop: "96px",
            paddingBottom: "96px",
            textAlign: "center",
            minHeight: "360px",
          },
        }),
        ...buildSectionTemplate("story-section"),
        ...buildSectionTemplate("values-grid"),
        ...buildSectionTemplate("cta-banner"),
      ];
    case "people":
      return [
        createBlock("hero", {
          content: {
            heading: "Our people",
            subheading: "The humans who make the magic happen.",
            showCta: false,
            overlayOpacity: 0.35,
          },
          styles: {
            paddingTop: "96px",
            paddingBottom: "96px",
            textAlign: "center",
            minHeight: "340px",
          },
        }),
        ...buildSectionTemplate("team-grid"),
        ...buildSectionTemplate("perks-list"),
      ];
    case "contact":
      return [
        sectionShell(
          [
            createBlock("heading", {
              content: { text: "Contact", level: "h1" },
              styles: { fontSize: "4xl", marginBottom: "12px" },
            }),
            createBlock("paragraph", {
              content: {
                text: "Questions about roles, recruiting, or partnerships? Reach out — we’d love to hear from you.",
              },
              styles: { marginBottom: "8px", textColor: "#64748b", maxWidth: "560px" },
            }),
          ],
          { maxWidth: "900px", paddingBottom: "40px" },
        ),
        ...buildSectionTemplate("contact-split"),
        ...buildSectionTemplate("faq-split"),
      ];
    case "jobs":
      return buildSectionTemplate("jobs-listing");
    case "job-detail":
      return defaultJobPageBlocks();
    default:
      return [];
  }
}

export function findExistingUniquePage(
  pages: CareerSitePage[],
  uniqueKey: "home" | "jobs" | "job",
): CareerSitePage | undefined {
  if (uniqueKey === "job") {
    return pages.find((page) => page.pageType === "job" || page.slug === JOB_TEMPLATE_SLUG);
  }
  return pages.find((page) => page.pageType === uniqueKey);
}

export function createPageFromTemplate(options: {
  templateId: PageTemplateId;
  title: string;
  pages: CareerSitePage[];
  slugify: (title: string) => string;
  ensureUniqueSlug: (pages: CareerSitePage[], slug: string) => string;
}): CareerSitePage {
  const meta = PAGE_TEMPLATES.find((item) => item.id === options.templateId) ?? PAGE_TEMPLATES[PAGE_TEMPLATES.length - 1];
  const title = options.title.trim() || meta.defaultTitle;
  const baseSlug =
    meta.pageType === "job"
      ? JOB_TEMPLATE_SLUG
      : options.ensureUniqueSlug(
          options.pages,
          options.slugify(title) || meta.defaultSlug,
        );

  return {
    id: meta.pageType === "job" ? "job-template" : createId(),
    slug: baseSlug,
    title,
    icon:
      meta.id === "home"
        ? "home"
        : meta.id === "jobs" || meta.id === "job-detail"
          ? "briefcase"
          : meta.id === "people"
            ? "users"
            : meta.id === "contact"
              ? "message"
              : "file",
    pageType: meta.pageType,
    visible: meta.pageType !== "job",
    order: options.pages.length,
    blocks: buildPageTemplateBlocks(meta.id),
  };
}
