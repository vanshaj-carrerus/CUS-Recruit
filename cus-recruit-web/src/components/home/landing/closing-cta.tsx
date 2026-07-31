import { Reveal } from "@/components/home/landing/reveal";
import { Eyebrow, GhostButton, PrimaryButton, Shell } from "@/components/home/landing/ui";

export function ClosingCta() {
  return (
    <section className="ai-canvas relative overflow-hidden py-24 md:py-32">
      <div className="ai-grid pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[420px] -translate-y-1/2 opacity-80 blur-3xl"
        aria-hidden
        style={{ background: "radial-gradient(ellipse 45% 60% at 50% 50%, rgba(139,92,246,0.26), transparent 70%)" }}
      />

      <Shell className="relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Ready when you are</Eyebrow>
          <h2 className="ai-display mt-5 text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-[1.06] tracking-[-0.04em] text-foreground">
            Stop running hiring out of{" "}
            <span className="ai-text-gradient">a spreadsheet and an inbox</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[15.5px] leading-relaxed text-foreground/55 md:text-[17px]">
            Book a 30-minute walkthrough against your own open roles. If it is not a fit, we will tell
            you so — no drip campaign afterwards.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <PrimaryButton href="/book-a-demo">Book a demo</PrimaryButton>
            <GhostButton href="/pricing">See pricing</GhostButton>
          </div>
          <p className="ai-mono mt-8 text-[11.5px] text-foreground/30">
            Prefer email? support@cusrecruit.com
          </p>
        </Reveal>
      </Shell>
    </section>
  );
}
