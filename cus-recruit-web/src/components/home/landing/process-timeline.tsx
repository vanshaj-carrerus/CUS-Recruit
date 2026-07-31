"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Compass,
  CreditCard,
  Handshake,
  MonitorPlay,
  Network,
  Send,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useRef, type ReactNode } from "react";

import { Eyebrow, SoonBadge } from "@/components/home/landing/ui";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Step = {
  id: string;
  icon: LucideIcon;
  title: string;
  copy: string;
  tag: string;
  visual: ReactNode;
  soon?: boolean;
};

function MockShell({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-muted/40">
      <div className="flex items-center gap-2 border-b border-border/60 px-3.5 py-2">
        <span className="h-1.5 w-1.5 rounded-full bg-primary/70" />
        <span className="ai-label text-[9px] text-foreground/35">{label}</span>
      </div>
      <div className="p-3.5">{children}</div>
    </div>
  );
}

function Bar({ label, value, width }: { label: string; value: string; width: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-foreground/50">{label}</span>
        <span className="ai-mono text-foreground/70">{value}</span>
      </div>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-gradient-to-r from-primary/70 to-accent" style={{ width }} />
      </div>
    </div>
  );
}

function Row({ left, right, muted }: { left: string; right: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border/50 bg-surface/80 px-3 py-2">
      <span className={`text-[12px] ${muted ? "text-foreground/40" : "text-foreground/75"}`}>{left}</span>
      <span className="ai-mono text-[10px] text-primary/80">{right}</span>
    </div>
  );
}

const STEPS: Step[] = [
  {
    id: "discover",
    icon: Compass,
    title: "You find us",
    tag: "Discover",
    copy: "You land here because hiring has outgrown a spreadsheet and a shared inbox. Read the pages, poke around the product, no form-wall in the way.",
    visual: (
      <MockShell label="cusrecruit.com">
        <div className="space-y-2">
          <div className="h-2 w-2/3 rounded-full bg-foreground/15" />
          <div className="h-2 w-1/2 rounded-full bg-foreground/10" />
          <div className="mt-3 flex gap-2">
            <span className="rounded-md bg-primary/80 px-2.5 py-1 text-[10px] font-semibold text-primary-foreground">
              Book a demo
            </span>
            <span className="rounded-md border border-border px-2.5 py-1 text-[10px] text-foreground/50">
              How it works
            </span>
          </div>
        </div>
      </MockShell>
    ),
  },
  {
    id: "contact",
    icon: Send,
    title: "You reach out",
    tag: "Contact",
    copy: "Book a demo, request a quote, or just email us. A real person from our team replies — not a chatbot loop or a three-day ticket queue.",
    visual: (
      <MockShell label="Demo request">
        <div className="space-y-2">
          <Row left="Company" right="Acme Labs" />
          <Row left="Hiring for" right="12 roles" />
          <Row left="Preferred slot" right="Tue, 3:00 PM" />
        </div>
      </MockShell>
    ),
  },
  {
    id: "walkthrough",
    icon: MonitorPlay,
    title: "You see the platform",
    tag: "Walkthrough",
    copy: "A guided walkthrough against your actual hiring problem — your roles, your stages, your team structure. You leave knowing whether this fits.",
    visual: (
      <MockShell label="Guided walkthrough">
        <div className="space-y-2">
          {["Pipeline & stages", "Career site builder", "Scorecards & interviews", "Reporting"].map((item) => (
            <div key={item} className="flex items-center gap-2.5">
              <BadgeCheck size={13} className="shrink-0 text-primary" strokeWidth={2} />
              <span className="text-[12px] text-foreground/60">{item}</span>
            </div>
          ))}
        </div>
      </MockShell>
    ),
  },
  {
    id: "plan",
    icon: CreditCard,
    title: "You pick a plan",
    tag: "Pricing",
    copy: "Flat, predictable pricing based on your team size — not a percentage of every salary you pay. You always know next month's bill.",
    visual: (
      <MockShell label="Plans">
        <div className="grid grid-cols-3 gap-2">
          {[
            { name: "Starter", note: "Small teams" },
            { name: "Growth", note: "Most popular", active: true },
            { name: "Scale", note: "Multi-team" },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`rounded-lg border p-2 text-center ${
                plan.active ? "border-primary/50 bg-primary/10" : "border-border/50 bg-muted/60"
              }`}
            >
              <p className={`text-[10.5px] font-semibold ${plan.active ? "text-primary" : "text-foreground/60"}`}>
                {plan.name}
              </p>
              <p className="mt-1 text-[9px] text-foreground/35">{plan.note}</p>
            </div>
          ))}
        </div>
      </MockShell>
    ),
  },
  {
    id: "listed",
    icon: BadgeCheck,
    title: "You get your workspace",
    tag: "Setup",
    copy: "Your company is provisioned with its own isolated workspace, branded career page and team invites. Nobody else's data touches yours.",
    visual: (
      <MockShell label="Workspace provisioned">
        <div className="space-y-2">
          <Row left="Workspace" right="acme-labs" />
          <Row left="Career page" right="Live" />
          <Row left="Team invited" right="6 seats" />
        </div>
      </MockShell>
    ),
  },
  {
    id: "publish",
    icon: Send,
    title: "You publish roles",
    tag: "Publish",
    copy: "Write a job with AI assistance, set your interview stages, hit publish. It appears on your career site immediately — no developer, no deploy.",
    visual: (
      <MockShell label="Open roles">
        <div className="space-y-2">
          <Row left="Senior Backend Engineer" right="Live" />
          <Row left="Product Designer" right="Live" />
          <Row left="Sales Lead — EMEA" right="Draft" muted />
        </div>
      </MockShell>
    ),
  },
  {
    id: "sync",
    icon: Network,
    title: "You syndicate everywhere",
    tag: "Distribute",
    soon: true,
    copy: "Push the same role to every job board you use and manage all of it from one dashboard, instead of logging into six portals to change one salary range.",
    visual: (
      <MockShell label="Board syndication">
        <div className="space-y-2">
          <Row left="LinkedIn Jobs" right="Queued" />
          <Row left="Indeed" right="Queued" />
          <Row left="Naukri" right="Queued" muted />
        </div>
      </MockShell>
    ),
  },
  {
    id: "candidates",
    icon: UsersRound,
    title: "Candidates come in",
    tag: "Screen",
    copy: "Every application lands in one queue, parsed into a structured profile and scored against the role — so the strongest people surface first.",
    visual: (
      <MockShell label="Applicant screening">
        <div className="space-y-2.5">
          <Bar label="Priya S. — Backend" value="94%" width="94%" />
          <Bar label="Daniel M. — Backend" value="81%" width="81%" />
          <Bar label="Rhea K. — Backend" value="66%" width="66%" />
        </div>
      </MockShell>
    ),
  },
  {
    id: "hire",
    icon: Handshake,
    title: "You hire the right one",
    tag: "Hire",
    copy: "Interview over Zoom from the candidate card, score against the same criteria every time, then send the offer. The whole decision trail stays on record.",
    visual: (
      <MockShell label="Offer sent">
        <div className="space-y-2">
          <Row left="Final scorecard" right="4.6 / 5" />
          <Row left="Interview panel" right="4 members" />
          <div className="flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2">
            <CalendarCheck size={13} className="shrink-0 text-primary" strokeWidth={2} />
            <span className="text-[11.5px] font-medium text-primary">Offer accepted — starts Mar 3</span>
          </div>
        </div>
      </MockShell>
    ),
  },
];

function StepCard({ step, index }: { step: Step; index: number }) {
  const Icon = step.icon;

  return (
    <article className="ai-panel flex h-[min(500px,72vh)] w-[min(400px,78vw)] shrink-0 flex-col rounded-2xl p-6 md:p-7">
      <div className="flex items-center justify-between gap-3">
        <span className="ai-mono inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-primary">
          <Icon size={12} strokeWidth={2} />
          {step.tag}
        </span>
        <div className="flex items-center gap-2">
          {step.soon ? <SoonBadge /> : null}
          <span className="ai-mono text-[11px] text-foreground/30">{String(index + 1).padStart(2, "0")}</span>
        </div>
      </div>

      <h3 className="ai-display mt-5 text-[1.35rem] font-bold leading-snug tracking-tight text-foreground md:text-[1.5rem]">
        {step.title}
      </h3>
      <p className="mt-2.5 text-[13.5px] leading-relaxed text-foreground/50">{step.copy}</p>

      <div className="mt-5 min-h-0 flex-1">{step.visual}</div>

      <div className="mt-5 border-t border-border/60 pt-4">
        <Link
          href="/book-a-demo"
          className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary transition-colors hover:text-accent"
        >
          Continue
          <ArrowRight
            size={14}
            strokeWidth={2}
            className="transition-transform duration-300 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}

export function ProcessTimeline() {
  const pinRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const pin = pinRef.current;
      const track = trackRef.current;
      if (!pin || !track) return;

      const getScrollDistance = () => Math.max(0, track.scrollWidth - pin.clientWidth);

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tween = gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            pin: true,
            scrub: 1,
            start: "top top",
            end: () => `+=${getScrollDistance()}`,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (progressRef.current) {
                gsap.set(progressRef.current, { scaleX: self.progress });
              }
            },
          },
        });

        const onResize = () => ScrollTrigger.refresh();
        window.addEventListener("resize", onResize);

        return () => {
          window.removeEventListener("resize", onResize);
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(track, { clearProps: "transform" });
        pin.classList.add("overflow-x-auto");
      });

      return () => mm.revert();
    },
    { scope: pinRef },
  );

  return (
    <section
      id="process"
      ref={pinRef}
      className="relative h-screen overflow-hidden border-y border-border/60"
    >
      <div className="ai-canvas-soft pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative flex h-full flex-col">
        <div className="mx-auto w-full max-w-[1900px] shrink-0 px-5 pb-6 pt-10 md:px-8 md:pb-8 md:pt-14">
          <div className="max-w-2xl">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="ai-display mt-3 text-[clamp(1.75rem,3.6vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.03em] text-foreground">
              From first visit to first hire,{" "}
              <span className="ai-text-gradient">one seamless path</span>
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-foreground/55 md:text-base">
              No implementation project, no six-week onboarding. Scroll to walk the whole journey.
            </p>
          </div>

          <div className="mt-6 h-px w-full overflow-hidden rounded-full bg-border/70 md:mt-8">
            <div
              ref={progressRef}
              className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-primary via-accent to-primary/40"
            />
          </div>
        </div>

        <div className="relative min-h-0 flex-1">
          <div
            ref={trackRef}
            className="absolute left-0 top-0 flex h-full w-max items-center gap-5 px-5 pb-10 pt-2 will-change-transform md:gap-6 md:px-8 md:pb-14"
          >
            {STEPS.map((step, index) => (
              <StepCard key={step.id} step={step} index={index} />
            ))}

            <div className="ai-panel flex h-[min(500px,72vh)] w-[min(280px,70vw)] shrink-0 flex-col justify-center rounded-2xl p-7 md:p-8">
              <p className="ai-label text-primary/70">Ready?</p>
              <h3 className="ai-display mt-3 text-2xl font-bold tracking-tight text-foreground">
                Start with a demo
              </h3>
              <p className="mt-3 text-[13.5px] leading-relaxed text-foreground/50">
                See the path end-to-end against your hiring process — no commitment required.
              </p>
              <Link
                href="/book-a-demo"
                className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-[14px] font-semibold text-primary-foreground shadow-[0_10px_36px_-12px_rgba(124,58,237,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent"
              >
                Book a demo
                <ArrowRight size={15} strokeWidth={2} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
