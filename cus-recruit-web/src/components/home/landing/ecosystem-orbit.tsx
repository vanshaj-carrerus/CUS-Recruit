import {
  CalendarDays,
  Inbox,
  Mail,
  MessagesSquare,
  Share2,
  Video,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import { Reveal, RevealGroup } from "@/components/home/landing/reveal";
import { Eyebrow, GhostButton, Shell } from "@/components/home/landing/ui";

type Node = { label: string; icon: LucideIcon; soon?: boolean };

const NODES: Node[] = [
  { label: "Zoom", icon: Video },
  { label: "Calendar", icon: CalendarDays },
  { label: "Gmail", icon: Mail },
  { label: "Outlook", icon: Inbox },
  { label: "Slack", icon: MessagesSquare, soon: true },
  { label: "LinkedIn", icon: Share2, soon: true },
];

const HIGHLIGHTS = [
  {
    title: "Interviews where you already meet",
    copy: "Generate a Zoom link from the candidate card and drop it straight into the invite. No copy-paste between tabs.",
  },
  {
    title: "Email that keeps its thread",
    copy: "Candidate conversations sync back to the profile, so the next person on your panel sees the full history.",
  },
  {
    title: "Open by design",
    copy: "Export your data whenever you want, and build on top of it with our API as your stack grows.",
  },
];

const ORBIT_DURATION = "44s";

function OrbitNode({ node, angle }: { node: Node; angle: number }) {
  const Icon = node.icon;

  return (
    <div className="absolute inset-[10%]" style={{ transform: `rotate(${angle}deg)` }}>
      <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
        <div className="ai-orbit-counter" style={{ "--ai-orbit-duration": ORBIT_DURATION } as React.CSSProperties}>
          <div style={{ transform: `rotate(${-angle}deg)` }}>
            <div className="ai-panel flex items-center gap-2 rounded-xl px-3 py-2 shadow-[0_12px_32px_-18px_rgba(20,18,42,0.22)]">
              <Icon size={14} strokeWidth={1.75} className="shrink-0 text-primary" />
              <span className="text-[12px] font-medium text-foreground/80">{node.label}</span>
              {node.soon ? <span className="h-1.5 w-1.5 rounded-full bg-primary/60" title="Coming soon" /> : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EcosystemOrbit() {
  return (
    <section className="relative overflow-hidden border-y border-border/60 py-20 md:py-28">
      <div className="ai-canvas-soft pointer-events-none absolute inset-0" aria-hidden />

      <Shell className="relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_minmax(0,520px)] lg:gap-20">
          <Reveal>
            <Eyebrow>Seamless ecosystem</Eyebrow>
            <h2 className="ai-display mt-4 text-[clamp(1.75rem,3.6vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.03em] text-foreground">
              Plugs into the tools your team{" "}
              <span className="ai-text-gradient">already opens every day</span>
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-foreground/55 md:text-base">
              Hiring does not happen in one tab. CUS Recruit sits in the middle of your calendar, your
              inbox and your meetings, so nothing has to be re-entered by hand.
            </p>

            <RevealGroup className="mt-9 space-y-5">
              {HIGHLIGHTS.map((item) => (
                <div key={item.title} data-reveal-item className="border-l border-border/80 pl-5">
                  <h3 className="text-[15px] font-semibold tracking-tight text-foreground/90">{item.title}</h3>
                  <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-foreground/45">{item.copy}</p>
                </div>
              ))}
            </RevealGroup>

            <div className="mt-9">
              <GhostButton href="/book-a-demo">Ask about an integration</GhostButton>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="ai-orbit-stage relative mx-auto aspect-square w-full max-w-[480px]">
              <div
                className="pointer-events-none absolute inset-[12%] rounded-full opacity-80 blur-3xl"
                aria-hidden
                style={{ background: "radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 68%)" }}
              />

              <div className="absolute inset-[10%] rounded-full border border-border/70" aria-hidden />
              <div className="absolute inset-[26%] rounded-full border border-dashed border-border/50" aria-hidden />
              <div className="absolute inset-[42%] rounded-full border border-border/40" aria-hidden />

              <div
                className="ai-orbit absolute inset-0"
                style={{ "--ai-orbit-duration": ORBIT_DURATION } as React.CSSProperties}
              >
                {NODES.map((node, index) => (
                  <OrbitNode key={node.label} node={node} angle={(360 / NODES.length) * index} />
                ))}
              </div>

              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <span className="ai-pulse-ring absolute inset-0 rounded-2xl border border-primary/50" aria-hidden />
                <div className="relative grid h-20 w-20 place-items-center rounded-2xl border border-primary/35 bg-primary/12 shadow-[0_0_48px_-12px_rgba(124,58,237,0.45)] backdrop-blur">
                  <Workflow size={28} strokeWidth={1.5} className="text-primary" />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Shell>
    </section>
  );
}
