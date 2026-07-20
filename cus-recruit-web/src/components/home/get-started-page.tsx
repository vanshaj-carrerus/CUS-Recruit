"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

type Article = {
  title: string;
  description: string;
};

type Section = {
  heading: string;
  articles: Article[];
};

const FEATURED: Article = {
  title: "Help and resources from our Support team",
  description: "Find help and resources from our Support team",
};

const SECTIONS: Section[] = [
  {
    heading: "Onboarding",
    articles: [
      {
        title: "Get help from our Support team",
        description: "Find help and resources from our Support team",
      },
      {
        title: "Getting started with CUS Tech",
        description: "Welcome to CUS Tech! Here's how to get started.",
      },
      {
        title: "Sign up for CUS Tech",
        description: "Sign up for a free trial of CUS Tech",
      },
      {
        title: "Create your company",
        description: "Create your company and set up your account",
      },
      {
        title: "Complete your company profile",
        description: "Complete your company profile to get the most out of CUS Tech",
      },
      {
        title: "Add your team",
        description: "Invite your team to CUS Tech",
      },
      {
        title: "Connect your email",
        description: "Connect your email to send emails from CUS Tech",
      },
      {
        title: "Create your first job",
        description: "Create your first job and start hiring",
      },
      {
        title: "Publish your job",
        description: "Publish your job and start receiving applications",
      },
      {
        title: "Review your first applications",
        description:
          "Review your first applications and move candidates through your process",
      },
    ],
  },
  {
    heading: "Customization",
    articles: [
      {
        title: "Customize your experience",
        description: "Customize your experience and make CUS Tech your own",
      },
      {
        title: "Customize your dashboard",
        description:
          "Customize your dashboard to see the information that matters most to you",
      },
    ],
  },
  {
    heading: "Imports",
    articles: [
      {
        title: "Import existing data",
        description: "Import existing data from your previous ATS or spreadsheet",
      },
      {
        title: "API imports",
        description: "Import data using the CUS Tech API",
      },
    ],
  },
];

const ALL_ARTICLES = [FEATURED, ...SECTIONS.flatMap((s) => s.articles)];

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.75" />
      <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <path
        d="M9 5l7 7-7 7"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RocketIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden className="text-primary-foreground">
      <path
        d="M12 3c3 2.5 5 6 5 10-2 0-4 .5-5 1.5C11 14.5 9 14 7 14c0-4 2-7.5 5-11Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 15.5 7 20M14.5 15.5 17 20M10 10.5h.01M14 9h.01"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArticleRow({ article }: { article: Article }) {
  return (
    <button
      type="button"
      className="group flex w-full cursor-pointer items-center gap-4 px-5 py-4 text-left transition hover:bg-primary/20 md:px-6"
    >
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold tracking-tight text-foreground">
          {article.title}
        </p>
        <p className="mt-0.5 text-[13px] leading-snug text-foreground/50">{article.description}</p>
      </div>
      <span className="text-foreground/30">
        <ChevronIcon />
      </span>
    </button>
  );
}

export function GetStartedPage() {
  const [query, setQuery] = useState("");

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { featured: FEATURED, sections: SECTIONS, count: ALL_ARTICLES.length };

    const match = (a: Article) =>
      a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q);

    const featured = match(FEATURED) ? FEATURED : null;
    const sections = SECTIONS.map((section) => ({
      ...section,
      articles: section.articles.filter(match),
    })).filter((section) => section.articles.length > 0);

    const count = (featured ? 1 : 0) + sections.reduce((n, s) => n + s.articles.length, 0);

    return { featured, sections, count };
  }, [query]);

  return (
    <div className="theme-cus-tech min-h-screen bg-white text-foreground antialiased">
      <div className="border-b border-black/[0.04] bg-white">
        <header className="mx-auto flex h-16 max-w-[860px] items-center justify-between px-5 md:px-8">
          <Link href="/help" className="flex items-center">
            <Image
              src="/brand/cus-tech-logo.png"
              alt="CUS Tech"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
              priority
            />
          </Link>
          <div className="flex items-center gap-5">
            <Link
              href="/login"
              className="text-sm font-medium text-foreground/70 transition hover:text-foreground"
            >
              Log in
            </Link>
            <span className="hidden items-center gap-1.5 text-sm text-foreground/50 sm:inline-flex">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M4 12h16M12 4c2.5 2.8 2.5 13.2 0 16M12 4c-2.5 2.8-2.5 13.2 0 16"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
              English
            </span>
          </div>
        </header>

        <div className="mx-auto max-w-[720px] px-5 pb-10 pt-2 md:px-8">
          <label className="relative block">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-foreground/40">
              <SearchIcon />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for articles..."
              className="w-full rounded-xl border border-black/[0.08] bg-white py-3.5 pl-11 pr-4 text-[15px] text-foreground shadow-[0_8px_24px_-16px_rgba(0,0,0,0.18)] outline-none transition placeholder:text-foreground/40 focus:border-primary focus:ring-2 focus:ring-primary/25"
            />
          </label>
        </div>
      </div>

      <main className="mx-auto max-w-[860px] px-5 py-10 md:px-8 md:py-12">
        <nav className="text-[13px] text-foreground/45">
          <Link href="/help" className="transition hover:text-foreground">
            All Collections
          </Link>
          <span className="mx-2">›</span>
          <span className="text-foreground/70">Get Started</span>
        </nav>

        <div className="mt-8 flex items-start gap-4 md:gap-5">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primary shadow-[0_6px_16px_-6px_rgba(var(--primary-shadow),0.55)] md:h-16 md:w-16">
            <RocketIcon />
          </span>
          <div>
            <h1 className="text-[1.85rem] font-semibold tracking-tight text-foreground md:text-[2.15rem]">
              Get Started
            </h1>
            <p className="mt-1 text-[15px] text-foreground/55">
              Get ready to start using CUS Tech
            </p>
            <p className="mt-3 text-[13px] text-foreground/40">
              {filteredSections.count}{" "}
              {filteredSections.count === 1 ? "article" : "articles"}
            </p>
          </div>
        </div>

        <div className="mt-10 space-y-6">
          {filteredSections.featured && (
            <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white shadow-[0_10px_28px_-22px_rgba(0,0,0,0.2)]">
              <ArticleRow article={filteredSections.featured} />
            </div>
          )}

          {filteredSections.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="mb-3 text-lg font-semibold tracking-tight text-foreground">
                {section.heading}
              </h2>
              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white shadow-[0_10px_28px_-22px_rgba(0,0,0,0.2)]">
                <ul className="divide-y divide-black/[0.06]">
                  {section.articles.map((article) => (
                    <li key={article.title}>
                      <ArticleRow article={article} />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}

          {filteredSections.count === 0 && (
            <p className="py-12 text-center text-sm text-foreground/50">
              No articles matched &ldquo;{query}&rdquo;. Try another search.
            </p>
          )}
        </div>
      </main>

      <footer className="border-t border-black/[0.06] bg-white py-12">
        <div className="mx-auto flex max-w-[860px] flex-col items-center px-5 text-center md:px-8">
          <Image
            src="/brand/cus-tech-logo.png"
            alt="CUS Tech"
            width={36}
            height={36}
            className="h-9 w-9 object-contain opacity-60"
          />
          <p className="mt-3 max-w-sm text-sm text-foreground/45">
            The recruitment software your candidates &amp; team will love
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-foreground/55">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <Link href="/pricing" className="hover:text-foreground">
              Pricing
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/book-a-demo" className="hover:text-foreground">
              Book a demo
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
