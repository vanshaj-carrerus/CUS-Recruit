import { Check, Minus } from "lucide-react";

import { Reveal, RevealGroup } from "@/components/home/landing/reveal";
import { SectionHeading, Shell } from "@/components/home/landing/ui";

type Row = { metric: string; caption: string; legacy: string; cus: string };

const ROWS: Row[] = [
  {
    metric: "Time to first shortlist",
    caption: "How long before you see a ranked list",
    legacy: "Two to four weeks of manual CV reading",
    cus: "Same day, ranked as applications arrive",
  },
  {
    metric: "Where candidates live",
    caption: "Your single source of truth",
    legacy: "Inboxes, spreadsheets and agency portals",
    cus: "One searchable pipeline the whole team shares",
  },
  {
    metric: "Screening consistency",
    caption: "Whether two reviewers reach the same call",
    legacy: "Whoever has time, judged however they feel",
    cus: "Structured scorecards on fixed criteria",
  },
  {
    metric: "Publishing a role",
    caption: "Getting a new job live",
    legacy: "A developer ticket and a sprint to wait for",
    cus: "Write, drag, publish — live in minutes",
  },
  {
    metric: "Interview scheduling",
    caption: "Coordination effort per candidate",
    legacy: "Email ping-pong across calendars",
    cus: "One-click links from the candidate card",
  },
  {
    metric: "Candidate experience",
    caption: "What applicants actually receive",
    legacy: "Silence, then a rejection months later",
    cus: "Branded pages and updates at every stage",
  },
  {
    metric: "Reporting",
    caption: "Knowing what is working",
    legacy: "Manual exports that are stale by Monday",
    cus: "Live funnel analytics per role and source",
  },
  {
    metric: "Cost model",
    caption: "What you pay to make a hire",
    legacy: "20–25% of the first year's salary, per hire",
    cus: "Flat subscription, however many people you hire",
  },
  {
    metric: "Data ownership",
    caption: "What happens if you walk away",
    legacy: "Your history stays in someone else's CRM",
    cus: "Yours, exportable in full at any time",
  },
];

function HeaderCell({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`ai-label px-6 py-4 text-foreground/35 ${className}`}>{children}</div>;
}

export function Comparison() {
  return (
    <section id="compare" className="relative overflow-hidden py-20 md:py-28">
      <div className="ai-canvas-soft pointer-events-none absolute inset-0" aria-hidden />

      <Shell className="relative">
        <Reveal>
          <SectionHeading
            eyebrow="Traditional vs CUS Recruit"
            title="A side-by-side look at what actually"
            highlight="changes for your team"
            description="Not a feature checklist. These are the nine places where hiring quietly costs you weeks, and what each one looks like once it runs on CUS Recruit."
          />
        </Reveal>

        {/* Desktop table */}
        <RevealGroup className="mt-14 hidden md:block" stagger={0.05}>
          <div className="grid grid-cols-[1.5fr_1.15fr_1.15fr] items-stretch">
            <HeaderCell>Metric</HeaderCell>
            <HeaderCell>Traditional hiring</HeaderCell>
            <div className="ai-label relative rounded-t-2xl border-x border-t border-primary/25 bg-primary/[0.06] px-6 py-4 text-primary">
              <span className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
              CUS Recruit
            </div>

            {ROWS.map((row) => (
              <div key={row.metric} data-reveal-item className="contents">
                <div className="border-t border-border/60 px-6 py-6">
                  <p className="text-[15px] font-semibold tracking-tight text-foreground">{row.metric}</p>
                  <p className="mt-1 text-[12.5px] leading-snug text-foreground/35">{row.caption}</p>
                </div>

                <div className="flex items-start gap-2.5 border-t border-border/60 px-6 py-6">
                  <Minus size={14} className="mt-0.5 shrink-0 text-foreground/25" strokeWidth={2} />
                  <p className="text-[13.5px] leading-relaxed text-foreground/45">{row.legacy}</p>
                </div>

                <div className="flex items-start gap-2.5 border-x border-t border-primary/25 bg-primary/[0.06] px-6 py-6">
                  <Check size={14} className="mt-0.5 shrink-0 text-primary" strokeWidth={2.5} />
                  <p className="text-[13.5px] font-medium leading-relaxed text-foreground/85">{row.cus}</p>
                </div>
              </div>
            ))}

            <div />
            <div />
            <div className="h-4 rounded-b-2xl border-x border-b border-t border-primary/25 bg-primary/[0.06]" />
          </div>
        </RevealGroup>

        {/* Mobile cards */}
        <RevealGroup className="mt-12 space-y-4 md:hidden" stagger={0.05}>
          {ROWS.map((row) => (
            <article key={row.metric} data-reveal-item className="ai-panel rounded-2xl p-5">
              <p className="text-[15px] font-semibold tracking-tight text-foreground">{row.metric}</p>
              <p className="mt-1 text-[12.5px] leading-snug text-foreground/35">{row.caption}</p>

              <div className="mt-4 space-y-3">
                <div>
                  <p className="ai-label text-foreground/30">Traditional</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-foreground/45">{row.legacy}</p>
                </div>
                <div className="rounded-xl border border-primary/25 bg-primary/[0.07] p-3.5">
                  <p className="ai-label text-primary">CUS Recruit</p>
                  <p className="mt-1.5 text-[13.5px] font-medium leading-relaxed text-foreground/85">{row.cus}</p>
                </div>
              </div>
            </article>
          ))}
        </RevealGroup>
      </Shell>
    </section>
  );
}
