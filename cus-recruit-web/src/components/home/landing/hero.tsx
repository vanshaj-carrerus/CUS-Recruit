"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef } from "react";

import { GhostButton, PrimaryButton, Shell } from "@/components/home/landing/ui";

const HERO_STATS = [
  { value: "1 day", label: "From signup to first live job post" },
  { value: "One pipeline", label: "Every role, candidate and note in one place" },
  { value: "Flat pricing", label: "No 20% placement fees, ever" },
];

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-hero='eyebrow']", { opacity: 0, y: 16, duration: 0.7 })
          .from("[data-hero='line-1']", { opacity: 0, y: 34, duration: 0.95 }, "-=0.45")
          .from("[data-hero='line-2']", { opacity: 0, y: 34, duration: 0.95 }, "-=0.75")
          .from("[data-hero='copy']", { opacity: 0, y: 24, duration: 0.8 }, "-=0.6")
          .from("[data-hero='actions']", { opacity: 0, y: 20, duration: 0.8 }, "-=0.55")
          .from("[data-hero='stat']", { opacity: 0, y: 18, duration: 0.7, stagger: 0.1 }, "-=0.5")
          .from("[data-hero='preview']", { opacity: 0, y: 60, scale: 0.97, duration: 1.2 }, "-=0.6");
      });

      // Cursor spotlight, pointer devices only.
      mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const section = sectionRef.current;
        const spotlight = spotlightRef.current;
        if (!section || !spotlight) return;

        const moveX = gsap.quickTo(spotlight, "x", { duration: 0.9, ease: "power3" });
        const moveY = gsap.quickTo(spotlight, "y", { duration: 0.9, ease: "power3" });

        const onMove = (event: PointerEvent) => {
          const bounds = section.getBoundingClientRect();
          moveX(event.clientX - bounds.left);
          moveY(event.clientY - bounds.top);
        };
        const onEnter = () => gsap.to(spotlight, { opacity: 1, duration: 0.5 });
        const onLeave = () => gsap.to(spotlight, { opacity: 0, duration: 0.5 });

        section.addEventListener("pointermove", onMove);
        section.addEventListener("pointerenter", onEnter);
        section.addEventListener("pointerleave", onLeave);

        return () => {
          section.removeEventListener("pointermove", onMove);
          section.removeEventListener("pointerenter", onEnter);
          section.removeEventListener("pointerleave", onLeave);
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="ai-canvas relative -mt-[72px] overflow-hidden pt-[72px]">
      <div className="ai-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="ai-scanlines pointer-events-none absolute inset-0 opacity-60" aria-hidden />

      <div
        ref={spotlightRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 hidden h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 opacity-0 blur-[80px] lg:block"
        style={{ background: "radial-gradient(circle, rgba(139,92,246,0.20) 0%, transparent 65%)" }}
      />

      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[1px] w-[240px] -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/70 to-transparent"
        aria-hidden
      />

      <Shell className="relative pb-20 pt-20 md:pb-28 md:pt-28">
        <div className="mx-auto max-w-3xl text-center">
          <p data-hero="eyebrow" className="ai-label text-primary/75">
            The hiring operating system
          </p>

          <h1 className="ai-display mt-6 text-[clamp(2.4rem,6.4vw,4.5rem)] font-extrabold leading-[1.02] tracking-[-0.045em]">
            <span data-hero="line-1" className="block text-foreground">
              Hire with precision.
            </span>
            <span data-hero="line-2" className="ai-text-gradient mt-1 block">
              Grow without limits.
            </span>
          </h1>

          <p
            data-hero="copy"
            className="mx-auto mt-7 max-w-xl text-[15.5px] leading-relaxed text-foreground/55 md:text-[17px]"
          >
            CUS Recruit turns scattered spreadsheets, inboxes and agency threads into one measurable
            hiring pipeline from your branded career page to the signed offer.
          </p>

          <div data-hero="actions" className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <PrimaryButton href="/book-a-demo">Book a demo</PrimaryButton>
            <GhostButton href="#process">See how it works</GhostButton>
          </div>

          <dl className="mx-auto mt-14 grid max-w-2xl gap-6 sm:grid-cols-3">
            {HERO_STATS.map((stat) => (
              <div key={stat.value} data-hero="stat" className="text-center">
                <dt className="ai-display text-lg font-bold tracking-tight text-foreground">{stat.value}</dt>
                <dd className="mt-1.5 text-[12.5px] leading-snug text-foreground/40">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div data-hero="preview" className="relative mx-auto mt-16 max-w-[1000px] md:mt-20">
          <div
            className="pointer-events-none absolute -inset-x-16 -top-10 bottom-0 opacity-70 blur-3xl"
            aria-hidden
            style={{ background: "radial-gradient(ellipse 60% 55% at 50% 40%, rgba(139,92,246,0.28), transparent 70%)" }}
          />
          <div className="ai-panel relative overflow-hidden rounded-2xl p-2 shadow-[0_40px_100px_-40px_rgba(20,18,42,0.28)]">
            <div className="flex items-center gap-2 px-3 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-destructive/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-warning/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-success/60" />
              <span className="ai-mono ml-3 truncate text-[11px] text-foreground/30">
                app.cusrecruit.com / pipeline
              </span>
            </div>
            <div className="relative overflow-hidden rounded-xl border border-border/70 bg-muted/60">
              <Image
                src="/images/dashboard-hero-ats.png"
                alt="CUS Recruit hiring pipeline dashboard"
                width={1600}
                height={1000}
                className="h-auto w-full object-cover object-top"
                priority
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"
                aria-hidden
              />
            </div>
          </div>
        </div>
      </Shell>

      <div className="ai-hairline h-px w-full" aria-hidden />
    </section>
  );
}
