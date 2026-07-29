"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type MegaItem = { title: string; desc?: string; href: string };
type MegaId = "product" | "resources";

const PRODUCT_COLUMNS: { heading?: string; items: MegaItem[] }[] = [
  {
    heading: "Solutions",
    items: [
      { title: "Applicant tracking system", desc: "Not your usual ATS", href: "#product" },
      { title: "Employer brand", desc: "The best candidate experience", href: "#solutions" },
      {
        title: "Candidate relationship management",
        desc: "Find the right candidates faster",
        href: "#product",
      },
      { title: "AI Co-pilot", desc: "Delegate time-consuming tasks", href: "#product" },
    ],
  },
  {
    heading: "Company size",
    items: [
      { title: "CUS Tech for Enterprise", desc: "1000+ employees", href: "#customers" },
      { title: "CUS Tech for small to midsize", desc: "Up to 1000 employees", href: "#customers" },
    ],
  },
  {
    heading: "Features",
    items: [
      { title: "Interview kits", desc: "Conduct structured interviews", href: "/pricing" },
      { title: "Career site", desc: "Attract the right candidates", href: "#solutions" },
      { title: "Automation and triggers", desc: "Streamline your hiring", href: "#product" },
      { title: "Reporting", desc: "Data-driven recruitment", href: "#product" },
      { title: "Onboarding", desc: "Seamlessly welcome new hires", href: "#product" },
      { title: "Integrations", desc: "Say hello to our 450+ friends", href: "/pricing" },
    ],
    // All features link handled below
  },
];

const RESOURCES_COLUMNS: { items: MegaItem[] }[] = [
  {
    items: [
      { title: "Contact", desc: "We'd love to chat", href: "/help" },
      { title: "Our essence", desc: "What we believe in", href: "#resources" },
    ],
  },
  {
    items: [
      { title: "Product news", href: "#resources" },
      { title: "Help center", href: "/help" },
    ],
  },
  {
    items: [
      { title: "Content hub", desc: "Latest within HR", href: "#resources" },
      { title: "Podcast", desc: "Happy Recruiting!", href: "#resources" },
    ],
  },
];

const NAV = [
  { label: "Product", href: "#product", mega: "product" as const },
  { label: "Solutions", href: "#solutions" },
  { label: "Customers", href: "#customers" },
  { label: "Pricing", href: "/pricing" },
  { label: "Resources", href: "#resources", mega: "resources" as const },
];

function ChevronDown({ open }: { open?: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      aria-hidden
      className={`opacity-55 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
    >
      <path
        d="M2 3.5L5 6.5L8 3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BrandMark() {
  return (
    <Link href="/" className="flex shrink-0 items-center">
      <Image
        src="/brand/cus-tech-logo.png"
        alt="CUS Tech"
        width={40}
        height={40}
        className="h-10 w-10 object-contain"
        priority
      />
    </Link>
  );
}

function MenuLink({
  title,
  desc,
  href,
  onClick,
}: {
  title: string;
  desc?: string;
  href: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="group relative block cursor-pointer rounded-2xl px-3.5 py-3 transition-all duration-200 hover:bg-primary/45"
    >
      <span className="absolute inset-y-2 left-0 w-[2px] scale-y-0 rounded-full bg-primary transition-transform duration-200 group-hover:scale-y-100" />
      <p className="text-[15px] font-semibold tracking-tight text-foreground">{title}</p>
      {desc ? (
        <p className="mt-0.5 text-[13px] leading-snug text-foreground/45 transition group-hover:text-foreground/60">
          {desc}
        </p>
      ) : null}
    </Link>
  );
}

function MegaPanel({
  id,
  onNavigate,
  compact,
}: {
  id: MegaId;
  onNavigate?: () => void;
  compact?: boolean;
}) {
  if (id === "resources") {
    return (
      <div
        className={
          compact
            ? "grid gap-6 px-1 py-1"
            : "grid gap-8 px-8 py-9 sm:grid-cols-2 md:grid-cols-3 md:gap-10 lg:gap-14"
        }
      >
        {RESOURCES_COLUMNS.map((col, i) => (
          <div key={i} className="flex flex-col">
            {col.items.map((item) => (
              <MenuLink key={item.title} {...item} onClick={onNavigate} />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className={
        compact
          ? "grid gap-7 px-1 py-1"
          : "grid gap-8 px-8 py-9 md:grid-cols-3 md:gap-10 lg:gap-14"
      }
    >
      {PRODUCT_COLUMNS.map((col) => (
        <div key={col.heading}>
          {col.heading && (
            <p className="mb-3 px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/35">
              {col.heading}
            </p>
          )}
          <div className="flex flex-col">
            {col.items.map((item) => (
              <MenuLink key={item.title} {...item} onClick={onNavigate} />
            ))}
            {col.heading === "Features" && (
              <Link
                href="/pricing"
                onClick={onNavigate}
                className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[14px] font-semibold text-foreground transition hover:text-foreground/70"
              >
                All features
                <span aria-hidden className="text-primary">
                  →
                </span>
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function MegaTrigger({
  label,
  id,
  isOpen,
  onOpen,
  onScheduleClose,
  onClose,
  panelWidth,
}: {
  label: string;
  id: MegaId;
  isOpen: boolean;
  onOpen: () => void;
  onScheduleClose: () => void;
  onClose: () => void;
  panelWidth: string;
}) {
  const zoneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const onPointerDown = (e: MouseEvent) => {
      if (!zoneRef.current?.contains(e.target as Node)) onClose();
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [isOpen, onClose]);

  return (
    <div ref={zoneRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        onMouseEnter={onOpen}
        onMouseLeave={onScheduleClose}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[15px] font-medium transition-colors duration-200 ${
          isOpen
            ? "text-foreground"
            : "text-foreground/75 hover:text-foreground"
        }`}
      >
        {label}
        <ChevronDown open={isOpen} />
      </button>

      {isOpen && (
        <>
          <div
            className="absolute left-1/2 top-full z-50 h-3 w-28 -translate-x-1/2"
            onMouseEnter={onOpen}
            onMouseLeave={onScheduleClose}
          />
          <div
            className={`absolute left-1/2 top-[calc(100%+10px)] z-50 ${panelWidth} -translate-x-1/2`}
            onMouseEnter={onOpen}
            onMouseLeave={onScheduleClose}
          >
            <div className="overflow-hidden rounded-[1.5rem] border border-black/[0.06] bg-white">
              <div className="h-1 w-full bg-gradient-to-r from-primary/20 via-primary to-primary/20" />
              <MegaPanel id={id} onNavigate={onClose} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

type AuthLink = { href: string; label: string };

export function MarketingNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMega, setActiveMega] = useState<MegaId | null>(null);
  const [mobileMega, setMobileMega] = useState<MegaId | null>(null);
  const [authLink, setAuthLink] = useState<AuthLink>({
    href: "/login",
    label: "Log in",
  });
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    closeTimer.current = setTimeout(() => setActiveMega(null), 80);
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
        if (
          user &&
          (user.role === "tenant_admin" || user.role === "employee") &&
          user.tenantId
        ) {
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
      if (window.scrollY > 40) setActiveMega(null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const anyMegaOpen = activeMega !== null;

  return (
    <header
      className={`theme-cus-tech sticky top-0 z-50 transition-all duration-300 ${
        scrolled || anyMegaOpen
          ? "bg-background/80 backdrop-blur-xl backdrop-saturate-150"
          : "bg-background/95 backdrop-blur-sm"
      }`}
    >
      <div className="relative mx-auto flex h-[68px] max-w-[1240px] items-center px-5 md:px-8">
        <BrandMark />

        <nav className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-7 lg:flex">
          {NAV.map((item) =>
            item.mega ? (
              <MegaTrigger
                key={item.label}
                label={item.label}
                id={item.mega}
                isOpen={activeMega === item.mega}
                onOpen={() => openMega(item.mega)}
                onScheduleClose={scheduleCloseMega}
                onClose={closeMega}
                panelWidth={
                  item.mega === "resources" ? "w-[min(92vw,720px)]" : "w-[min(92vw,980px)]"
                }
              />
            ) : (
              <a
                key={item.label}
                href={item.href}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[15px] font-medium text-foreground/75 transition hover:text-foreground"
                onMouseEnter={closeMega}
              >
                {item.label}
              </a>
            ),
          )}
        </nav>

        <div className="ml-auto hidden items-center gap-5 lg:flex" onMouseEnter={closeMega}>
          <Link
            href={authLink.href}
            className="cursor-pointer text-[15px] font-medium text-foreground/75 transition hover:text-foreground"
          >
            {authLink.label}
          </Link>
          <Link
            href="/book-a-demo"
            className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-[15px] font-semibold text-primary-foreground transition hover:brightness-95"
          >
            Book a demo
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface/70 text-foreground lg:hidden"
        >
          {open ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path
                d="M4 4L14 14M14 4L4 14"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path
                d="M2.5 5h13M2.5 9h13M2.5 13h13"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <div className="max-h-[calc(100vh-68px)] overflow-y-auto bg-background px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV.map((item) =>
              item.mega ? (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileMega((v) => (v === item.mega ? null : item.mega))
                    }
                    className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-[15px] font-medium text-foreground/80 transition hover:bg-primary/20 hover:text-foreground"
                  >
                    {item.label}
                    <ChevronDown open={mobileMega === item.mega} />
                  </button>
                  {mobileMega === item.mega && (
                    <div className="mb-2 mt-1 rounded-2xl border border-border bg-muted/40 px-2 py-3">
                      <MegaPanel
                        id={item.mega}
                        compact
                        onNavigate={() => {
                          setOpen(false);
                          setMobileMega(null);
                        }}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-[15px] font-medium text-foreground/80 transition hover:bg-primary/20 hover:text-foreground"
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
              className="rounded-xl px-3 py-3 text-center text-[15px] font-medium text-foreground/80 hover:bg-primary/20"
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
      )}
    </header>
  );
}
