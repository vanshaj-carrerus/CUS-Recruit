import { Reveal, RevealGroup } from "@/components/home/landing/reveal";
import { SectionHeading, Shell } from "@/components/home/landing/ui";

type Phase = {
  status: string;
  tone: "live" | "next" | "horizon";
  title: string;
  copy: string;
  items: string[];
};

const PHASES: Phase[] = [
  {
    status: "Shipping now",
    tone: "live",
    title: "The hiring core, working today",
    copy: "Everything below is live in the product right now — not a mockup on a roadmap slide.",
    items: [
      "Applicant tracking and pipeline stages",
      "Drag-and-drop career site builder",
      "AI-assisted job descriptions",
      "Zoom interviews from the candidate card",
      "Scorecards and team collaboration",
      "Funnel and time-to-hire analytics",
    ],
  },
  {
    status: "Next up",
    tone: "next",
    title: "What we are building this year",
    copy: "The work already underway, driven mostly by what current teams keep asking us for.",
    items: [
      "One-click syndication to every job board",
      "Interview recording and AI summaries",
      "Custom career-site domains",
      "Slack and Teams notifications",
      "Offer approval workflows",
      "Public API and webhooks",
    ],
  },
  {
    status: "On the horizon",
    tone: "horizon",
    title: "Where we think hiring goes next",
    copy: "Bigger bets. Directional rather than dated — we would rather ship these properly than early.",
    items: [
      "Quality-of-hire signals after the offer",
      "Structured agency collaboration portal",
      "Native mobile apps for hiring managers",
      "Market and compensation intelligence",
      "Integration marketplace",
      "Multi-region data residency",
    ],
  },
];

const TONE: Record<Phase["tone"], { dot: string; text: string; ring: string }> = {
  live: { dot: "bg-success", text: "text-success", ring: "border-success/25 bg-success/10" },
  next: { dot: "bg-primary", text: "text-primary", ring: "border-primary/25 bg-primary/10" },
  horizon: { dot: "bg-foreground/35", text: "text-foreground/45", ring: "border-border bg-muted/40" },
};

export function Ambition() {
  return (
    <section id="ambition" className="relative overflow-hidden py-20 md:py-28">
      <div className="ai-canvas-soft pointer-events-none absolute inset-0" aria-hidden />

      <Shell className="relative">
        <Reveal>
          <SectionHeading
            eyebrow="Our ambition"
            title="We are building the hiring layer"
            highlight="every growing company deserves"
            description="Recruiting software has spent a decade getting more expensive and less honest about what it does. We are going the other way: show the roadmap, ship it, and charge a flat price."
          />
        </Reveal>

        <RevealGroup className="mt-14 grid gap-4 lg:grid-cols-3" stagger={0.1}>
          {PHASES.map((phase) => {
            const tone = TONE[phase.tone];

            return (
              <article
                key={phase.status}
                data-reveal-item
                className="ai-panel ai-lift flex flex-col rounded-2xl p-6 md:p-7"
              >
                <span
                  className={`ai-mono inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] ${tone.ring} ${tone.text}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
                  {phase.status}
                </span>

                <h3 className="ai-display mt-5 text-[18px] font-bold leading-snug tracking-tight text-foreground">
                  {phase.title}
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-foreground/45">{phase.copy}</p>

                <ul className="mt-6 space-y-3 border-t border-border/60 pt-6">
                  {phase.items.map((item) => (
                    <li key={item} className="flex gap-3 text-[13.5px] leading-snug text-foreground/60">
                      <span className={`mt-[7px] h-1 w-1 shrink-0 rounded-full ${tone.dot}`} />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </RevealGroup>
      </Shell>
    </section>
  );
}
