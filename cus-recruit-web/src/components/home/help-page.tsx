"use client";

import Link from "next/link";

import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { jakarta, jetbrains, MONO } from "@/components/home/landing/product-ui";
import { useMemo, useState, type ReactNode } from "react";

type IconKey =
  | "rocket"
  | "key"
  | "settings"
  | "globe"
  | "users"
  | "megaphone"
  | "play"
  | "clipboard"
  | "user"
  | "video"
  | "chat"
  | "folder"
  | "spark"
  | "chart"
  | "shield"
  | "phone"
  | "building"
  | "info"
  | "trend"
  | "link"
  | "puzzle";

type HelpCategory = {
  title: string;
  description: string;
  articles: number;
  icon: IconKey;
};

const CATEGORIES: HelpCategory[] = [
  {
    title: "Get Started",
    description: "Set up your company, invite your team, and launch your first hiring workflow.",
    articles: 15,
    icon: "rocket",
  },
  {
    title: "Manage Your User Account",
    description: "Update your profile, password, notifications, and personal preferences.",
    articles: 8,
    icon: "key",
  },
  {
    title: "Account Settings",
    description: "Configure company settings, billing details, and workspace preferences.",
    articles: 14,
    icon: "settings",
  },
  {
    title: "Career Site & Content",
    description: "Build and customize your career site pages, jobs, and employer brand.",
    articles: 19,
    icon: "globe",
  },
  {
    title: "User Access",
    description: "Manage roles, permissions, and who can access hiring data.",
    articles: 7,
    icon: "users",
  },
  {
    title: "Publish Jobs",
    description: "Create, edit, and publish job openings across your channels.",
    articles: 12,
    icon: "megaphone",
  },
  {
    title: "How-to Videos",
    description: "Watch short walkthroughs for the most common CUS Recruit workflows.",
    articles: 9,
    icon: "play",
  },
  {
    title: "Recruitment Process",
    description: "Design stages, scorecards, and hiring workflows that fit your team.",
    articles: 16,
    icon: "clipboard",
  },
  {
    title: "Candidate Management",
    description: "Track applicants, move candidates through stages, and collaborate.",
    articles: 18,
    icon: "user",
  },
  {
    title: "Webinars",
    description: "Join live sessions and learn hiring best practices with our team.",
    articles: 5,
    icon: "video",
  },
  {
    title: "Communicate with Candidates",
    description: "Send messages, templates, and updates throughout the hiring journey.",
    articles: 10,
    icon: "chat",
  },
  {
    title: "Candidate Pool",
    description: "Build talent pools, tag candidates, and nurture future hires.",
    articles: 8,
    icon: "folder",
  },
  {
    title: "AI & Co-Pilot",
    description: "Use AI to draft job posts, summarize feedback, and speed up hiring.",
    articles: 11,
    icon: "spark",
  },
  {
    title: "Analytics & Insights",
    description: "Measure pipeline health, source quality, and hiring performance.",
    articles: 13,
    icon: "chart",
  },
  {
    title: "Security & Compliance",
    description: "Understand privacy, access controls, and data protection options.",
    articles: 9,
    icon: "shield",
  },
  {
    title: "Mobile App",
    description: "Review candidates and stay on top of hiring from your phone.",
    articles: 6,
    icon: "phone",
  },
  {
    title: "Multi-Brand & Entity Solutions",
    description: "Run multiple brands or entities from one CUS Recruit workspace.",
    articles: 7,
    icon: "building",
  },
  {
    title: "Information for Candidates",
    description: "Guides for applicants using career sites and interview links.",
    articles: 8,
    icon: "info",
  },
  {
    title: "Promote",
    description: "Boost visibility for open roles and reach the right talent faster.",
    articles: 6,
    icon: "trend",
  },
  {
    title: "Channel Integrations",
    description: "Connect job boards and posting channels to expand your reach.",
    articles: 12,
    icon: "link",
  },
  {
    title: "Partner Integrations",
    description: "Connect HRIS, calendar, assessment, and other partner tools.",
    articles: 15,
    icon: "puzzle",
  },
];

function SvgIcon({ children }: { children: ReactNode }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      {children}
    </svg>
  );
}

const stroke = {
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const ICON_TONES = [
  "bg-[#8b5cf6] text-white",
  "bg-[#f0eafe] text-[#8b5cf6]",
  "bg-[#96f5a8] text-[#1c1b22]",
  "bg-[#1c1b22] text-white",
];

function CategoryIcon({ name, tone }: { name: IconKey; tone: number }) {
  const icons: Record<IconKey, ReactNode> = {
    rocket: (
      <SvgIcon>
        <path d="M12 3c3 2.5 5 6 5 10-2 0-4 .5-5 1.5C11 14.5 9 14 7 14c0-4 2-7.5 5-11Z" {...stroke} />
        <path d="M9.5 15.5 7 20M14.5 15.5 17 20M10 10.5h.01M14 9h.01" {...stroke} />
      </SvgIcon>
    ),
    key: (
      <SvgIcon>
        <circle cx="8.5" cy="14.5" r="3.5" {...stroke} />
        <path d="M11.5 12.5 20 4m-3 0 3 3M16.5 7.5l2 2" {...stroke} />
      </SvgIcon>
    ),
    settings: (
      <SvgIcon>
        <circle cx="12" cy="12" r="3" {...stroke} />
        <path
          d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"
          {...stroke}
        />
      </SvgIcon>
    ),
    globe: (
      <SvgIcon>
        <circle cx="12" cy="12" r="8" {...stroke} />
        <path d="M4 12h16M12 4c2.5 2.8 2.5 13.2 0 16M12 4c-2.5 2.8-2.5 13.2 0 16" {...stroke} />
      </SvgIcon>
    ),
    users: (
      <SvgIcon>
        <circle cx="9" cy="8" r="3" {...stroke} />
        <path d="M3.5 19c.8-3 2.8-4.5 5.5-4.5S13.7 16 14.5 19" {...stroke} />
        <circle cx="16.5" cy="8.5" r="2.5" {...stroke} />
        <path d="M15 14.5c2 .3 3.6 1.4 4.5 4.5" {...stroke} />
      </SvgIcon>
    ),
    megaphone: (
      <SvgIcon>
        <path d="M4 11v2c0 1.5 1.5 2.5 3.5 2.5H9l2 4h2l-1.2-4H15l5-5.5L15 5H9.5C6.5 5 4 7 4 11Z" {...stroke} />
        <path d="M4.5 13.5c0 2 .8 3.5 2 4" {...stroke} />
      </SvgIcon>
    ),
    play: (
      <SvgIcon>
        <rect x="4" y="5" width="16" height="14" rx="2.5" {...stroke} />
        <path d="M10 9.5v5l5-2.5-5-2.5Z" {...stroke} />
      </SvgIcon>
    ),
    clipboard: (
      <SvgIcon>
        <rect x="6" y="5" width="12" height="15" rx="2" {...stroke} />
        <path d="M9 5.5V4.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 4.5v1M9 11h6M9 15h4" {...stroke} />
      </SvgIcon>
    ),
    user: (
      <SvgIcon>
        <circle cx="12" cy="8" r="3.5" {...stroke} />
        <path d="M5 19.5c1.2-3.5 3.8-5 7-5s5.8 1.5 7 5" {...stroke} />
      </SvgIcon>
    ),
    video: (
      <SvgIcon>
        <rect x="3.5" y="7" width="11" height="10" rx="2" {...stroke} />
        <path d="M14.5 10.5 20 8v8l-5.5-2.5" {...stroke} />
      </SvgIcon>
    ),
    chat: (
      <SvgIcon>
        <path
          d="M5 6.5h14A1.5 1.5 0 0 1 20.5 8v7A1.5 1.5 0 0 1 19 16.5h-5.5L8.5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V8A1.5 1.5 0 0 1 5 6.5Z"
          {...stroke}
        />
      </SvgIcon>
    ),
    folder: (
      <SvgIcon>
        <path
          d="M4 8.5A1.5 1.5 0 0 1 5.5 7H9l2 2h7.5A1.5 1.5 0 0 1 20 10.5v7A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5v-9Z"
          {...stroke}
        />
      </SvgIcon>
    ),
    spark: (
      <SvgIcon>
        <path d="M12 3.5 13.8 9H19.5L15 12.5 16.8 18.5 12 15.2 7.2 18.5 9 12.5 4.5 9h5.7L12 3.5Z" {...stroke} />
      </SvgIcon>
    ),
    chart: (
      <SvgIcon>
        <path d="M4 19h16M7 16V10M12 16V7M17 16v-4" {...stroke} />
      </SvgIcon>
    ),
    shield: (
      <SvgIcon>
        <path d="M12 3.5 19 6.5v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9v-5l7-3Z" {...stroke} />
        <path d="M9.5 12.2 11.2 14l3.5-4" {...stroke} />
      </SvgIcon>
    ),
    phone: (
      <SvgIcon>
        <rect x="8" y="3.5" width="8" height="17" rx="2" {...stroke} />
        <path d="M11 17.5h2" {...stroke} />
      </SvgIcon>
    ),
    building: (
      <SvgIcon>
        <path d="M5 20V6.5A1.5 1.5 0 0 1 6.5 5H12v15M12 8h5.5A1.5 1.5 0 0 1 19 9.5V20M5 20h14" {...stroke} />
        <path d="M8 9h1.5M8 12.5H9.5M8 16H9.5M14.5 12H16M14.5 15.5H16" {...stroke} />
      </SvgIcon>
    ),
    info: (
      <SvgIcon>
        <circle cx="12" cy="12" r="8" {...stroke} />
        <path d="M12 11v5M12 8h.01" {...stroke} />
      </SvgIcon>
    ),
    trend: (
      <SvgIcon>
        <path d="M4 16.5 10 10.5l3.5 3.5L20 7.5" {...stroke} />
        <path d="M14.5 7.5H20V13" {...stroke} />
      </SvgIcon>
    ),
    link: (
      <SvgIcon>
        <path d="M9.5 14.5 14.5 9.5" {...stroke} />
        <path d="M11 17.5 8.5 20A3.5 3.5 0 1 1 4 15.5L6.5 13M13 6.5 15.5 4A3.5 3.5 0 1 1 20 8.5L17.5 11" {...stroke} />
      </SvgIcon>
    ),
    puzzle: (
      <SvgIcon>
        <path
          d="M8 4.5h3.2a2 2 0 1 1 0 3.2H14A1.5 1.5 0 0 1 15.5 9v2.3a2 2 0 1 1 0 3.4V17A1.5 1.5 0 0 1 14 18.5h-2.3a2 2 0 1 1-3.4 0H6A1.5 1.5 0 0 1 4.5 17v-2.8a2 2 0 1 1 0-3.4V9A1.5 1.5 0 0 1 6 7.5h2V4.5Z"
          {...stroke}
        />
      </SvgIcon>
    ),
  };

  return (
    <span className={`grid h-11 w-11 place-items-center rounded-xl ${ICON_TONES[tone % ICON_TONES.length]}`}>
      {icons[name]}
    </span>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.75" />
      <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function HelpPage() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q),
    );
  }, [query]);

  const totalArticles = CATEGORIES.reduce((n, c) => n + c.articles, 0);

  return (
    <div
      className={`${jakarta.variable} ${jetbrains.variable} min-h-screen bg-[#fbfaf8] font-[family-name:var(--font-jakarta)] text-[#1c1b22] antialiased`}
    >
      <LandingNavbar />

      <main className="mx-auto flex w-full max-w-[1540px] flex-col gap-[clamp(56px,7vw,88px)] px-6 pb-12 pt-14 sm:px-10 sm:pt-20 lg:px-14">
        {/* Hero + search */}
        <section className="flex flex-col items-center gap-6 text-center">
          <span
            className={`${MONO} flex items-center gap-2 rounded-full border border-[#e7e6ec] bg-white px-3 py-[7px] text-[10px] font-bold tracking-[0.1em]`}
          >
            <span className="h-[7px] w-[7px] rounded-full bg-[#8b5cf6]" />
            HELP CENTER
          </span>
          <h1 className="max-w-[900px] text-[clamp(2.75rem,6vw,5rem)] font-bold leading-[0.98] tracking-[-0.05em] [text-wrap:balance]">
            How can we <span className="text-[#8b5cf6]">help you?</span>
          </h1>
          <p className="max-w-[560px] text-[17px] leading-[1.6] text-[#5e5c68]">
            Guides and answers for jobs, candidates, career sites, AI, analytics and more — straight from the
            CUS Recruit team.
          </p>
          <label className="relative mt-2 block w-full max-w-[680px]">
            <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-[#5e5c68]">
              <SearchIcon />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for articles..."
              className="w-full rounded-full border border-[#e7e6ec] bg-white py-4 pl-12 pr-5 text-[15px] text-[#1c1b22] shadow-[0_20px_50px_rgba(28,27,34,0.06)] outline-none transition placeholder:text-[#5e5c68] focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/20"
            />
          </label>
          <div className={`${MONO} flex flex-wrap justify-center gap-2 text-[10px] font-bold tracking-[0.1em] text-[#5e5c68]`}>
            <span className="rounded-full bg-white px-3 py-1.5 ring-1 ring-[#e7e6ec]">{CATEGORIES.length} TOPICS</span>
            <span className="rounded-full bg-white px-3 py-1.5 ring-1 ring-[#e7e6ec]">{totalArticles} ARTICLES</span>
          </div>
        </section>

        {/* Categories */}
        <section className="flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-4">
              <span
                className={`${MONO} self-start rounded-full bg-[#1c1b22] px-2.5 py-[5px] text-[9px] font-bold tracking-[0.1em] text-white`}
              >
                BROWSE BY TOPIC
              </span>
              <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold leading-[1] tracking-[-0.045em]">
                {query.trim() ? (
                  <>
                    Results for <span className="text-[#8b5cf6]">&ldquo;{query.trim()}&rdquo;</span>
                  </>
                ) : (
                  <>
                    Every guide, <span className="text-[#8b5cf6]">organized.</span>
                  </>
                )}
              </h2>
            </div>
            <p className="text-[14px] text-[#5e5c68]">
              Showing {filtered.length} of {CATEGORIES.length} topics
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((category) => {
              const href = category.title === "Get Started" ? "/help/get-started" : undefined;
              const tone = CATEGORIES.indexOf(category);

              const cardClassName =
                "group flex flex-col rounded-[22px] border border-[#e7e6ec] bg-white p-6 text-left transition hover:-translate-y-0.5 hover:border-[#c9bbf9] hover:shadow-[0_20px_50px_rgba(28,27,34,0.08)]";

              const body = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <CategoryIcon name={category.icon} tone={tone} />
                    <span className="text-[#5e5c68] transition group-hover:text-[#8b5cf6]">↗</span>
                  </div>
                  <h3 className="mt-5 text-[18px] font-bold tracking-[-0.02em]">{category.title}</h3>
                  <p className="mt-2 flex-1 text-[14px] leading-[1.55] text-[#5e5c68]">{category.description}</p>
                  <span
                    className={`${MONO} mt-5 self-start rounded-full bg-[#f0eafe] px-2.5 py-1 text-[9px] font-bold tracking-[0.1em] text-[#8b5cf6]`}
                  >
                    {category.articles} {category.articles === 1 ? "ARTICLE" : "ARTICLES"}
                  </span>
                </>
              );

              return href ? (
                <Link key={category.title} href={href} className={cardClassName}>
                  {body}
                </Link>
              ) : (
                <button key={category.title} type="button" className={cardClassName}>
                  {body}
                </button>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <p className="rounded-[22px] border border-dashed border-[#e7e6ec] bg-white py-16 text-center text-[15px] text-[#5e5c68]">
              No articles matched &ldquo;{query}&rdquo;. Try another search.
            </p>
          )}
        </section>

        {/* Contact CTA */}
        <section className="flex flex-wrap items-center justify-between gap-8 rounded-[22px] bg-[#1c1b22] p-[clamp(2rem,5vw,3.5rem)] text-white">
          <div className="flex max-w-[620px] flex-col gap-4">
            <span className={`${MONO} text-[10px] font-bold tracking-[0.12em] text-[#c9bbf9]`}>STILL STUCK?</span>
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.02] tracking-[-0.045em]">
              Talk to a real person on our team.
            </h2>
            <p className="text-sm leading-[1.55] text-[#c9c7d1]">
              Book a quick call and we&rsquo;ll walk you through anything you need.
            </p>
          </div>
          <Link
            href="/book-a-demo"
            className="whitespace-nowrap rounded-full bg-[#8b5cf6] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#7a48ee]"
          >
            Contact support →
          </Link>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
