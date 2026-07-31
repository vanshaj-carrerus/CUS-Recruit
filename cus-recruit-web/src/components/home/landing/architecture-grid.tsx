import { Boxes, BrainCircuit, Globe2, LineChart, ShieldCheck, Video, type LucideIcon } from "lucide-react";

import { Reveal, RevealGroup } from "@/components/home/landing/reveal";
import { SectionHeading, Shell } from "@/components/home/landing/ui";

type Card = {
  index: string;
  label: string;
  title: string;
  copy: string;
  icon: LucideIcon;
  span: string;
  visual?: "nodes" | "meeting" | "funnel";
};

const CARDS: Card[] = [
  {
    index: "/01",
    label: "Multi-tenant core",
    title: "Every company gets its own clean room",
    copy: "Workspaces are isolated end to end — separate candidates, separate team members, separate career site. One company's data never sits next to another's, so you can scale from one hiring team to a hundred without re-architecting anything.",
    icon: Boxes,
    span: "lg:col-span-4",
    visual: "nodes",
  },
  {
    index: "/02",
    label: "Access control",
    title: "The right people see the right things",
    copy: "Platform admins, company admins and employees each get a scoped view. Candidate documents are served through authenticated routes, never guessable links.",
    icon: ShieldCheck,
    span: "lg:col-span-2",
  },
  {
    index: "/03",
    label: "AI copilot",
    title: "Drafting and screening, handled",
    copy: "Generate job descriptions in your voice and turn any CV into a structured, comparable profile.",
    icon: BrainCircuit,
    span: "lg:col-span-2",
  },
  {
    index: "/04",
    label: "Interview infrastructure",
    title: "Zoom interviews without the tab shuffle",
    copy: "Create the meeting, send the invite and run the call from inside the candidate profile — then attach the scorecard to the same record while it is still fresh.",
    icon: Video,
    span: "lg:col-span-4",
    visual: "meeting",
  },
  {
    index: "/05",
    label: "Career site engine",
    title: "Your brand, on your own pages",
    copy: "A drag-and-drop builder for career pages, job listings and custom content — published per company, no deploy required.",
    icon: Globe2,
    span: "lg:col-span-3",
  },
  {
    index: "/06",
    label: "Reporting",
    title: "Numbers you can actually act on",
    copy: "Funnel conversion, source performance and time-to-hire, broken down per role and per team.",
    icon: LineChart,
    span: "lg:col-span-3",
    visual: "funnel",
  },
];

function NodesVisual() {
  return (
    <svg viewBox="0 0 120 120" className="h-28 w-28 text-primary/30" fill="none" aria-hidden>
      <circle cx="60" cy="60" r="13" fill="currentColor" />
      {[0, 60, 120, 180, 240, 300].map((angle) => {
        const radians = (angle * Math.PI) / 180;
        const x = 60 + Math.cos(radians) * 40;
        const y = 60 + Math.sin(radians) * 40;
        return (
          <g key={angle}>
            <line x1="60" y1="60" x2={x} y2={y} stroke="currentColor" strokeWidth="1.5" />
            <circle cx={x} cy={y} r="8" fill="currentColor" />
          </g>
        );
      })}
    </svg>
  );
}

function MeetingVisual() {
  return (
    <div className="ai-panel-quiet flex items-center justify-center gap-3 rounded-xl px-6 py-7">
      <span className="h-7 w-7 rounded-full bg-muted" />
      <span className="grid h-11 w-11 place-items-center rounded-full border border-primary/40 bg-primary/15 text-primary">
        <Video size={16} strokeWidth={1.75} />
      </span>
      <span className="h-7 w-7 rounded-full bg-muted" />
    </div>
  );
}

function FunnelVisual() {
  return (
    <div className="mt-5 space-y-2">
      {[
        { label: "Applied", width: "100%" },
        { label: "Screened", width: "62%" },
        { label: "Interviewed", width: "34%" },
        { label: "Hired", width: "12%" },
      ].map((stage) => (
        <div key={stage.label} className="flex items-center gap-3">
          <span className="ai-mono w-20 shrink-0 text-[10px] text-foreground/35">{stage.label}</span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <span
              className="block h-full rounded-full bg-gradient-to-r from-primary/70 to-accent"
              style={{ width: stage.width }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

export function ArchitectureGrid() {
  return (
    <section id="platform" className="relative overflow-hidden border-y border-border/60 py-20 md:py-28">
      <div className="ai-canvas-soft pointer-events-none absolute inset-0" aria-hidden />

      <Shell className="relative">
        <Reveal>
          <SectionHeading
            eyebrow="Platform architecture"
            title="Built to hold up when your"
            highlight="hiring gets serious"
            description="The parts of the product you never think about until they break. We thought about them first."
          />
        </Reveal>

        <RevealGroup className="mt-14 grid gap-4 lg:grid-cols-6" stagger={0.07}>
          {CARDS.map((card) => {
            const Icon = card.icon;

            return (
              <article
                key={card.index}
                data-reveal-item
                className={`ai-panel ai-lift group relative flex flex-col overflow-hidden rounded-2xl p-6 md:p-7 ${card.span}`}
              >
                {card.visual === "nodes" ? (
                  <div className="pointer-events-none absolute -right-4 -top-4 opacity-70 transition-transform duration-700 group-hover:scale-110">
                    <NodesVisual />
                  </div>
                ) : null}

                <span className="grid h-9 w-9 place-items-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                  <Icon size={16} strokeWidth={1.75} />
                </span>

                <p className="ai-label mt-5 text-primary/70">
                  <span className="text-primary">{card.index}</span> {card.label}
                </p>

                <h3 className="ai-display mt-2.5 text-[17px] font-bold leading-snug tracking-tight text-foreground md:text-[19px]">
                  {card.title}
                </h3>

                <p className="mt-2.5 max-w-lg text-[13.5px] leading-relaxed text-foreground/45">{card.copy}</p>

                {card.visual === "meeting" ? <div className="mt-auto pt-6">{<MeetingVisual />}</div> : null}
                {card.visual === "funnel" ? <FunnelVisual /> : null}
              </article>
            );
          })}
        </RevealGroup>
      </Shell>
    </section>
  );
}
