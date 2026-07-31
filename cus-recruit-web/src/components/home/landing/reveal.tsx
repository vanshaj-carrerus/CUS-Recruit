"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const EASE = "power3.out";

/** Runs `build` only when the visitor has not asked for reduced motion. */
function withMotion(build: () => void) {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", build);
  return () => mm.revert();
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 26,
  start = "top 88%",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  start?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () =>
      withMotion(() => {
        gsap.from(ref.current, {
          opacity: 0,
          y,
          duration: 0.9,
          delay,
          ease: EASE,
          scrollTrigger: { trigger: ref.current, start, once: true },
        });
      }),
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Staggers any descendant marked with `data-reveal-item`. */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  y = 24,
  start = "top 85%",
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  y?: number;
  start?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () =>
      withMotion(() => {
        const items = gsap.utils.toArray<HTMLElement>("[data-reveal-item]", ref.current);
        if (items.length === 0) return;

        gsap.from(items, {
          opacity: 0,
          y,
          duration: 0.85,
          ease: EASE,
          stagger,
          scrollTrigger: { trigger: ref.current, start, once: true },
        });
      }),
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Counts up to `value` when scrolled into view. */
export function CountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const formatted = `${prefix}${value.toFixed(decimals)}${suffix}`;

  useGSAP(
    () =>
      withMotion(() => {
        const node = ref.current;
        if (!node) return;

        const counter = { current: 0 };
        gsap.to(counter, {
          current: value,
          duration: 1.9,
          ease: "power2.out",
          scrollTrigger: { trigger: node, start: "top 92%", once: true },
          onUpdate: () => {
            node.textContent = `${prefix}${counter.current.toFixed(decimals)}${suffix}`;
          },
        });
      }),
    { scope: ref },
  );

  return (
    <span ref={ref} className={className}>
      {formatted}
    </span>
  );
}

/** Moves children on a slow parallax as the section scrolls past. */
export function Parallax({
  children,
  className,
  distance = 60,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () =>
      withMotion(() => {
        gsap.to(ref.current, {
          y: -distance,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }),
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
