import { CountUp, RevealGroup } from "@/components/home/landing/reveal";
import { Shell } from "@/components/home/landing/ui";

const METRICS = [
  { value: 1, suffix: "", label: "Workspace", copy: "Every role, candidate, note and interview in one place." },
  { value: 0, suffix: "%", label: "Placement fees", copy: "A flat subscription, however many people you hire." },
  { value: 24, suffix: "/7", label: "Always collecting", copy: "Your career page keeps taking applications overnight." },
  { value: 100, suffix: "%", label: "Yours to export", copy: "Take your entire hiring history with you, any time." },
];

export function ImpactMetrics() {
  return (
    <section className="relative overflow-hidden py-16 md:py-20">
      <div className="ai-hairline absolute inset-x-0 top-0 h-px" aria-hidden />

      <Shell>
        <RevealGroup className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4" stagger={0.09}>
          {METRICS.map((metric) => (
            <div key={metric.label} data-reveal-item>
              <p className="ai-display text-[clamp(2.25rem,4vw,3rem)] font-extrabold leading-none tracking-[-0.04em]">
                <span className="ai-text-gradient">
                  <CountUp value={metric.value} suffix={metric.suffix} />
                </span>
              </p>
              <p className="ai-label mt-4 text-foreground/70">{metric.label}</p>
              <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-foreground/40">{metric.copy}</p>
            </div>
          ))}
        </RevealGroup>
      </Shell>

      <div className="ai-hairline absolute inset-x-0 bottom-0 h-px" aria-hidden />
    </section>
  );
}
