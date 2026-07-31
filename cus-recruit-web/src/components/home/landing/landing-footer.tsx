import Image from "next/image";
import Link from "next/link";

import { Shell } from "@/components/home/landing/ui";

const COLUMNS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "Platform",
    links: [
      { label: "Applicant tracking", href: "#platform" },
      { label: "Career site builder", href: "#platform" },
      { label: "AI copilot", href: "#platform" },
      { label: "Interviews & scorecards", href: "#platform" },
      { label: "Analytics", href: "#platform" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "Our ambition", href: "#ambition" },
      { label: "How we compare", href: "#compare" },
      { label: "Pricing", href: "/pricing" },
      { label: "Book a demo", href: "/book-a-demo" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Help center", href: "/help" },
      { label: "Getting started", href: "/help/get-started" },
      { label: "FAQ", href: "#faq" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Security", href: "#platform" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="relative border-t border-border/60 bg-background pb-10 pt-16">
      <Shell>
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2.6fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-primary/25 bg-primary/10">
                <Image
                  src="/brand/cus-tech-logo.png"
                  alt=""
                  width={26}
                  height={26}
                  className="h-[22px] w-[22px] object-contain"
                />
              </span>
              <span className="ai-display text-[15px] font-bold tracking-tight text-foreground">
                CUS<span className="text-primary">Recruit</span>
              </span>
            </div>

            <p className="ai-display mt-5 text-lg font-bold tracking-tight text-foreground">
              Hire with precision. Grow without limits.
            </p>
            <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-foreground/45">
              The applicant tracking system for teams who would rather spend their time talking to
              candidates than chasing them through a spreadsheet.
            </p>

            <Link
              href="mailto:support@cusrecruit.com"
              className="ai-lift mt-7 inline-flex flex-col rounded-2xl border border-border bg-surface/60 px-5 py-4"
            >
              <span className="ai-label text-foreground/35">Talk to us</span>
              <span className="mt-1.5 text-[14px] font-medium text-foreground/80">support@cusrecruit.com</span>
            </Link>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {COLUMNS.map((column) => (
              <div key={column.heading}>
                <p className="ai-label text-foreground/35">{column.heading}</p>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-[13.5px] text-foreground/50 transition-colors hover:text-primary"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-border/60 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="ai-mono text-[11.5px] text-foreground/30">
            © {new Date().getFullYear()} CUS Recruit. All rights reserved.
          </p>
          <p className="ai-mono text-[11.5px] text-foreground/30">Built for hiring teams that move fast.</p>
        </div>
      </Shell>
    </footer>
  );
}
