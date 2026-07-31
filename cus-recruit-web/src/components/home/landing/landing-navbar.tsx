"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Leaf = { title: string; desc?: string; href: string; soon?: boolean };
type Category = { id: string; label: string; caption: string; items: Leaf[] };
type MegaId = "platform" | "resources";

const PLATFORM_CATEGORIES: Category[] = [
  {
    id: "core",
    label: "Core ATS",
    caption: "Every role, every candidate, one pipeline.",
    items: [
      { title: "Job management", desc: "Draft, approve and publish roles", href: "#platform" },
      { title: "Candidate pipeline", desc: "Drag-and-drop stages your team agrees on", href: "#platform" },
      { title: "Applications inbox", desc: "One queue instead of five", href: "#platform" },
      { title: "Talent pool", desc: "Keep good people warm for the next role", href: "#platform" },
      { title: "Team collaboration", desc: "Shared notes, mentions and handoffs", href: "#platform" },
      { title: "Offers & onboarding", desc: "From accepted to first day", href: "#platform" },
    ],
  },
  {
    id: "career-site",
    label: "Career site",
    caption: "Your employer brand, live in minutes.",
    items: [
      { title: "Drag-and-drop builder", desc: "No developer ticket required", href: "#platform" },
      { title: "Branded job pages", desc: "Your colours, your voice", href: "#platform" },
      { title: "Apply flow", desc: "Short forms, higher completion", href: "#platform" },
      { title: "Custom domains", desc: "careers.yourcompany.com", href: "#ambition", soon: true },
    ],
  },
  {
    id: "ai",
    label: "AI copilot",
    caption: "The busywork, handled.",
    items: [
      { title: "AI job descriptions", desc: "A solid first draft in seconds", href: "#platform" },
      { title: "Resume parsing", desc: "Structured profiles from any CV", href: "#platform" },
      { title: "Smart screening", desc: "Surface the strongest fits first", href: "#platform" },
      { title: "Interview summaries", desc: "Notes written for you", href: "#ambition", soon: true },
    ],
  },
  {
    id: "interviews",
    label: "Interviews",
    caption: "Structured, consistent, on the record.",
    items: [
      { title: "Zoom interviews", desc: "Launch straight from the candidate card", href: "#platform" },
      { title: "Scheduling links", desc: "Stop the email ping-pong", href: "#platform" },
      { title: "Scorecards", desc: "Compare on evidence, not memory", href: "#platform" },
      { title: "Interview kits", desc: "Same questions, every candidate", href: "#platform" },
    ],
  },
  {
    id: "insights",
    label: "Insights",
    caption: "Know what your hiring is actually doing.",
    items: [
      { title: "Hiring funnel", desc: "Where candidates drop and why", href: "#platform" },
      { title: "Time to hire", desc: "Tracked per role and per team", href: "#platform" },
      { title: "Source performance", desc: "Spend where it works", href: "#platform" },
      { title: "Team activity", desc: "Who is moving the pipeline", href: "#platform" },
    ],
  },
];

const RESOURCE_CATEGORIES: Category[] = [
  {
    id: "learn",
    label: "Learn",
    caption: "Get productive fast.",
    items: [
      { title: "Help center", desc: "Guides and answers", href: "/help" },
      { title: "Getting started", desc: "Your first week on CUS Recruit", href: "/help/get-started" },
      { title: "Product updates", desc: "What shipped recently", href: "#ambition" },
      { title: "API & webhooks", desc: "Build on top of your data", href: "#ambition", soon: true },
    ],
  },
  {
    id: "company",
    label: "Company",
    caption: "Who we are and where we're headed.",
    items: [
      { title: "Our ambition", desc: "The roadmap we're building toward", href: "#ambition" },
      { title: "Why CUS Recruit", desc: "How we compare", href: "#compare" },
      { title: "Contact us", desc: "Talk to a human", href: "/help" },
    ],
  },
  {
    id: "trust",
    label: "Trust",
    caption: "Your candidate data, handled properly.",
    items: [
      { title: "Privacy policy", desc: "What we collect and why", href: "/privacy" },
      { title: "Security", desc: "Access control and encryption", href: "#platform" },
      { title: "Data ownership", desc: "Export everything, any time", href: "#platform" },
    ],
  },
];

const MEGA: Record<MegaId, { categories: Category[]; footerLabel: string; footerHref: string }> = {
  platform: { categories: PLATFORM_CATEGORIES, footerLabel: "See the full platform", footerHref: "#platform" },
  resources: { categories: RESOURCE_CATEGORIES, footerLabel: "Visit the help center", footerHref: "/help" },
};

const NAV: { label: string; href: string; mega?: MegaId }[] = [
  { label: "Platform", href: "#platform", mega: "platform" },
  { label: "Process", href: "#process" },
  { label: "Compare", href: "#compare" },
  { label: "Pricing", href: "/pricing" },
  { label: "Resources", href: "#ambition", mega: "resources" },
];

function Chevron({ open, className = "" }: { open?: boolean; className?: string }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      aria-hidden
      className={`transition-transform duration-300 ${open ? "rotate-180" : ""} ${className}`}
    >
      <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className={className}>
      <path d="M3 6h6m0 0L6.5 3.5M9 6l-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BrandMark() {
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5">
      <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl border border-primary/25 bg-primary/10">
        <Image src="/brand/cus-tech-logo.png" alt="" width={26} height={26} className="h-[22px] w-[22px] object-contain" priority />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </span>
      <span className="ai-display text-[15px] font-bold tracking-tight text-foreground">
        CUS<span className="text-primary">Recruit</span>
      </span>
    </Link>
  );
}

function LeafLink({ leaf, onNavigate }: { leaf: Leaf; onNavigate?: () => void }) {
  return (
    <Link
      href={leaf.href}
      onClick={onNavigate}
      className="group/leaf relative block rounded-xl px-3.5 py-2.5 transition-colors duration-200 hover:bg-primary/10"
    >
      <span className="flex items-center gap-2">
        <span className="text-[14px] font-semibold tracking-tight text-foreground/90 transition-colors group-hover/leaf:text-foreground">
          {leaf.title}
        </span>
        {leaf.soon ? (
          <span className="ai-mono rounded-full border border-primary/25 bg-primary/10 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-primary">
            Soon
          </span>
        ) : null}
      </span>
      {leaf.desc ? (
        <span className="mt-0.5 block text-[12.5px] leading-snug text-foreground/40 transition-colors group-hover/leaf:text-foreground/60">
          {leaf.desc}
        </span>
      ) : null}
    </Link>
  );
}

/** Left rail of categories + right grid of that category's links. */
function MegaPanel({ id, onNavigate }: { id: MegaId; onNavigate?: () => void }) {
  const { categories, footerLabel, footerHref } = MEGA[id];
  const [activeId, setActiveId] = useState(categories[0].id);
  const active = categories.find((c) => c.id === activeId) ?? categories[0];

  return (
    <div className="grid grid-cols-[248px_1fr]">
      <div className="border-r border-border/70 bg-muted/50 p-3">
        {categories.map((category) => {
          const isActive = category.id === active.id;
          return (
            <button
              key={category.id}
              type="button"
              onMouseEnter={() => setActiveId(category.id)}
              onFocus={() => setActiveId(category.id)}
              onClick={() => setActiveId(category.id)}
              aria-current={isActive}
              className={`relative flex w-full items-center justify-between rounded-lg px-3.5 py-3 text-left text-[14px] font-medium transition-colors duration-200 ${
                isActive ? "bg-muted/80 text-foreground" : "text-foreground/60 hover:text-foreground/90"
              }`}
            >
              <span
                className={`absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-primary transition-transform duration-300 ${
                  isActive ? "scale-y-100" : "scale-y-0"
                }`}
              />
              {category.label}
              <Chevron className={`-rotate-90 ${isActive ? "text-primary opacity-100" : "opacity-35"}`} />
            </button>
          );
        })}
      </div>

      <div className="flex flex-col p-6">
        <p className="ai-label px-3.5 text-foreground/35">{active.caption}</p>
        <div className="mt-3 grid flex-1 auto-rows-min grid-cols-2 gap-x-4 gap-y-0.5">
          {active.items.map((leaf) => (
            <LeafLink key={leaf.title} leaf={leaf} onNavigate={onNavigate} />
          ))}
        </div>
        <div className="mt-4 border-t border-border/70 pt-3">
          <Link
            href={footerHref}
            onClick={onNavigate}
            className="group/all inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13.5px] font-semibold text-primary transition-colors hover:text-accent"
          >
            {footerLabel}
            <ArrowRight className="transition-transform duration-300 group-hover/all:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function MobileMegaPanel({ id, onNavigate }: { id: MegaId; onNavigate: () => void }) {
  const { categories } = MEGA[id];
  const [openId, setOpenId] = useState<string | null>(categories[0].id);

  return (
    <div className="mt-1 mb-2 rounded-2xl border border-border/70 bg-muted/50 p-2">
      {categories.map((category) => {
        const isOpen = openId === category.id;
        return (
          <div key={category.id} className="border-b border-border/50 last:border-b-0">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : category.id)}
              className="flex w-full items-center justify-between px-3 py-3 text-left text-[14px] font-medium text-foreground/85"
            >
              {category.label}
              <Chevron open={isOpen} className="opacity-50" />
            </button>
            {isOpen ? (
              <div className="pb-2">
                {category.items.map((leaf) => (
                  <LeafLink key={leaf.title} leaf={leaf} onNavigate={onNavigate} />
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

type AuthLink = { href: string; label: string };

export function LandingNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMega, setActiveMega] = useState<MegaId | null>(null);
  const [mobileMega, setMobileMega] = useState<MegaId | null>(null);
  const [authLink, setAuthLink] = useState<AuthLink>({ href: "/login", label: "Log in" });
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const openMega = (id: MegaId) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveMega(id);
  };

  const closeMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveMega(null);
  };

  const scheduleCloseMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActiveMega(null), 120);
  };

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    let cancelled = false;

    const loadAuthLink = async () => {
      try {
        const response = await fetch("/api/auth/me");
        const payload = await response.json();
        if (cancelled) return;

        const user = payload.user;
        if (user && (user.role === "tenant_admin" || user.role === "employee") && user.tenantId) {
          setAuthLink({ href: "/dashboard", label: "Dashboard" });
          return;
        }
        if (user?.role === "platform_admin") {
          setAuthLink({ href: "/admin", label: "Admin" });
          return;
        }
        setAuthLink({ href: "/login", label: "Log in" });
      } catch {
        if (!cancelled) setAuthLink({ href: "/login", label: "Log in" });
      }
    };

    void loadAuthLink();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      if (window.scrollY > 60) setActiveMega(null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!activeMega) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMega();
    };
    const onPointerDown = (event: MouseEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) closeMega();
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [activeMega]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const megaOpen = activeMega !== null;

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled || megaOpen || open
          ? "border-b border-border/70 bg-background/80 backdrop-blur-xl backdrop-saturate-150"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="relative mx-auto flex h-[72px] w-full max-w-[1900px] items-center px-5 md:px-8">
        <BrandMark />

        <nav className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1 lg:flex">
          {NAV.map((item) =>
            item.mega ? (
              <button
                key={item.label}
                type="button"
                aria-expanded={activeMega === item.mega}
                aria-haspopup="true"
                onMouseEnter={() => openMega(item.mega!)}
                onMouseLeave={scheduleCloseMega}
                onClick={() => (activeMega === item.mega ? closeMega() : openMega(item.mega!))}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-[14.5px] font-medium transition-colors duration-200 ${
                  activeMega === item.mega ? "text-foreground" : "text-foreground/65 hover:text-foreground"
                }`}
              >
                {item.label}
                <Chevron open={activeMega === item.mega} className="opacity-50" />
              </button>
            ) : (
              <a
                key={item.label}
                href={item.href}
                onMouseEnter={closeMega}
                className="inline-flex cursor-pointer items-center rounded-lg px-3 py-2 text-[14.5px] font-medium text-foreground/65 transition-colors duration-200 hover:text-foreground"
              >
                {item.label}
              </a>
            ),
          )}
        </nav>

        <div className="ml-auto hidden items-center gap-2 lg:flex" onMouseEnter={closeMega}>
          <Link
            href={authLink.href}
            className="rounded-lg px-3.5 py-2 text-[14.5px] font-medium text-foreground/65 transition-colors hover:text-foreground"
          >
            {authLink.label}
          </Link>
          <Link
            href="/book-a-demo"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-[14.5px] font-semibold text-primary-foreground shadow-[0_8px_28px_-10px_rgba(124,58,237,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent"
          >
            Book a demo
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface/70 text-foreground lg:hidden"
        >
          {open ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2.5 5h13M2.5 9h13M2.5 13h13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {megaOpen ? (
        <div className="pointer-events-none absolute inset-x-0 top-full hidden justify-center px-5 lg:flex">
          <div
            className="pointer-events-auto w-full max-w-[980px] pt-2"
            onMouseEnter={() => openMega(activeMega)}
            onMouseLeave={scheduleCloseMega}
          >
            <div className="animate-scale-in overflow-hidden rounded-2xl border border-border bg-surface/95 shadow-[0_32px_80px_-28px_rgba(20,18,42,0.22)] backdrop-blur-2xl">
              <div className="ai-hairline h-px w-full" />
              <MegaPanel id={activeMega} onNavigate={closeMega} />
            </div>
          </div>
        </div>
      ) : null}

      {open ? (
        <div className="max-h-[calc(100vh-72px)] overflow-y-auto bg-background px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-0.5">
            {NAV.map((item) =>
              item.mega ? (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => setMobileMega((value) => (value === item.mega ? null : item.mega!))}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-[15px] font-medium text-foreground/80 transition hover:bg-muted/60 hover:text-foreground"
                  >
                    {item.label}
                    <Chevron open={mobileMega === item.mega} className="opacity-50" />
                  </button>
                  {mobileMega === item.mega ? (
                    <MobileMegaPanel
                      id={item.mega}
                      onNavigate={() => {
                        setOpen(false);
                        setMobileMega(null);
                      }}
                    />
                  ) : null}
                </div>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-[15px] font-medium text-foreground/80 transition hover:bg-muted/60 hover:text-foreground"
                >
                  {item.label}
                </a>
              ),
            )}
          </nav>
          <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
            <Link
              href={authLink.href}
              onClick={() => setOpen(false)}
              className="rounded-xl border border-border px-3 py-3 text-center text-[15px] font-medium text-foreground/80"
            >
              {authLink.label}
            </Link>
            <Link
              href="/book-a-demo"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 text-[15px] font-semibold text-primary-foreground"
            >
              Book a demo
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
