"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  Compass,
  CreditCard,
  Globe,
  Handshake,
  MonitorPlay,
  Network,
  Send,
  Sparkles,
  UsersRound,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { SoonBadge } from "@/components/home/landing/ui";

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

function MockShell({ children, label, accentColor = "from-purple-500 to-blue-500" }: { children: ReactNode; label: string; accentColor?: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-[#070b16]/90 shadow-lg backdrop-blur-md transition-all group-hover:border-slate-700">
      <div className="flex items-center justify-between border-b border-slate-800/70 px-3.5 py-2.5 bg-[#0a0e1e]/80">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-500/80" />
          <span className="h-2 w-2 rounded-full bg-amber-500/80" />
          <span className="h-2 w-2 rounded-full bg-emerald-500/80" />
          <span className="ai-mono ml-2 text-[10px] font-semibold text-slate-400">{label}</span>
        </div>
        <div className={`h-1.5 w-12 rounded-full bg-linear-to-r ${accentColor} opacity-70`} />
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function Bar({ label, value, width, color = "from-purple-500 via-indigo-500 to-cyan-400" }: { label: string; value: string; width: string; color?: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11.5px] font-medium">
        <span className="text-slate-300">{label}</span>
        <span className="ai-mono font-bold text-cyan-400">{value}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-900/90 border border-slate-800">
        <div className={`h-full rounded-full bg-linear-to-r ${color} transition-all duration-500`} style={{ width }} />
      </div>
    </div>
  );
}

function Row({ left, right, statusColor = "text-purple-300 bg-purple-950/60 border-purple-800/40", muted }: { left: string; right: string; statusColor?: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#0c1122]/90 px-3.5 py-2.5 transition-colors hover:border-slate-700">
      <span className={`text-[12px] font-medium ${muted ? "text-slate-500" : "text-slate-200"}`}>{left}</span>
      <span className={`ai-mono rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wide ${statusColor}`}>{right}</span>
    </div>
  );
}

const STEPS: Step[] = [
  {
    id: "discover",
    icon: Compass,
    title: "You find us",
    tag: "Discover",
    copy: "You land here because hiring has outgrown spreadsheets and inbox chaos. Explore features, preview the AI copilot — no form-wall blocking your way.",
    visual: (
      <MockShell label="cusrecruit.com/platform">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-300">
            <Globe size={13} className="text-cyan-400" />
            <span>Next-Gen Hiring Engine</span>
          </div>
          <div className="h-2 w-3/4 rounded-full bg-slate-700/60" />
          <div className="h-2 w-1/2 rounded-full bg-slate-800/60" />
          <div className="mt-3 flex items-center gap-2">
            <span className="rounded-lg bg-linear-to-r from-purple-600 to-blue-600 px-3 py-1.5 text-[10.5px] font-bold text-white shadow-md">
              Book a demo
            </span>
            <span className="rounded-lg border border-slate-700 bg-white/5 px-3 py-1.5 text-[10.5px] font-medium text-slate-300">
              Interactive tour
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
    copy: "Book a demo or request a custom quote. A senior hiring architect from our team responds directly — no robotic auto-responders or 3-day wait times.",
    visual: (
      <MockShell label="Demo Request Received">
        <div className="space-y-2">
          <Row left="Company" right="Acme Tech Labs" statusColor="text-cyan-300 bg-cyan-950/60 border-cyan-800/40" />
          <Row left="Active Openings" right="12 Roles" statusColor="text-indigo-300 bg-indigo-950/60 border-indigo-800/40" />
          <Row left="Assigned Specialist" right="Direct 1-on-1" statusColor="text-emerald-300 bg-emerald-950/60 border-emerald-800/40" />
        </div>
      </MockShell>
    ),
  },
  {
    id: "walkthrough",
    icon: MonitorPlay,
    title: "You see the platform",
    tag: "Walkthrough",
    copy: "A tailored product walkthrough focused on your actual recruitment workflow — your stages, your scorecards, your team structure. Complete transparency.",
    visual: (
      <MockShell label="Live Guided Walkthrough">
        <div className="space-y-2">
          {[
            "AI Candidate Match Scoring",
            "Branded Career Site Builder",
            "Structured Scorecards & Zoom Kits",
            "Pipeline Analytics & Funnels",
          ].map((item) => (
            <div key={item} className="flex items-center justify-between rounded-lg border border-slate-800/70 bg-[#0d1224] px-3 py-1.5">
              <span className="flex items-center gap-2 text-[11.5px] text-slate-300">
                <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                {item}
              </span>
              <span className="ai-mono text-[9.5px] text-purple-300">Verified</span>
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
    copy: "Transparent, flat-rate pricing designed for high-growth teams — never a 20% placement tax on salaries. Predictable billing every month.",
    visual: (
      <MockShell label="Select Plan">
        <div className="grid grid-cols-3 gap-2">
          {[
            { name: "Starter", price: "$49/m", note: "1-5 roles" },
            { name: "Growth", price: "$149/m", note: "Most Popular", active: true },
            { name: "Scale", price: "$349/m", note: "Unlimited" },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl border p-2.5 text-center transition-all ${plan.active
                ? "border-purple-500/80 bg-linear-to-b from-purple-950/50 to-indigo-950/40 shadow-[0_0_15px_rgba(168,85,247,0.25)]"
                : "border-slate-800/80 bg-[#0b0f1f]"
                }`}
            >
              <p className={`text-[11px] font-bold ${plan.active ? "text-purple-300" : "text-slate-300"}`}>
                {plan.name}
              </p>
              <p className="ai-mono my-1 text-[12px] font-extrabold text-white">{plan.price}</p>
              <p className="text-[8.5px] text-slate-400">{plan.note}</p>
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
    copy: "Your isolated enterprise workspace is provisioned instantly with a custom career portal, single sign-on, and team permission controls.",
    visual: (
      <MockShell label="Workspace Provisioned">
        <div className="space-y-2">
          <Row left="Portal URL" right="acme.cusrecruit.ai" statusColor="text-cyan-300 bg-cyan-950/60 border-cyan-800/40" />
          <Row left="Career Site" right="● Live & Branded" statusColor="text-emerald-300 bg-emerald-950/60 border-emerald-800/40" />
          <Row left="Team Seats" right="Unlimited Included" statusColor="text-purple-300 bg-purple-950/60 border-purple-800/40" />
        </div>
      </MockShell>
    ),
  },
  {
    id: "publish",
    icon: Send,
    title: "You publish roles",
    tag: "Publish",
    copy: "Draft job descriptions in seconds using our AI assistant, configure interview scorecards, and hit publish immediately without waiting on engineering.",
    visual: (
      <MockShell label="Active Openings">
        <div className="space-y-2">
          <Row left="Senior Staff AI Engineer" right="✨ AI Assisted • Live" statusColor="text-emerald-300 bg-emerald-950/60 border-emerald-800/40" />
          <Row left="Head of Product Design" right="Live" statusColor="text-cyan-300 bg-cyan-950/60 border-cyan-800/40" />
          <Row left="Growth Marketing Lead" right="Drafting" statusColor="text-slate-400 bg-slate-900 border-slate-700" muted />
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
    copy: "Push open positions to leading job boards and social networks simultaneously. Centralize all inbound applications in one unified pipeline.",
    visual: (
      <MockShell label="Global Board Sync">
        <div className="space-y-2">
          <Row left="LinkedIn Jobs" right="Active Sync" statusColor="text-blue-300 bg-blue-950/60 border-blue-800/40" />
          <Row left="Indeed Global" right="Active Sync" statusColor="text-indigo-300 bg-indigo-950/60 border-indigo-800/40" />
          <Row left="Naukri & Regional" right="Queued" statusColor="text-slate-400 bg-slate-900 border-slate-700" muted />
        </div>
      </MockShell>
    ),
  },
  {
    id: "candidates",
    icon: UsersRound,
    title: "Candidates come in",
    tag: "Screen",
    copy: "Applications stream directly into your dashboard. Our AI parser structures resumes, evaluates technical experience, and highlights top matches first.",
    visual: (
      <MockShell label="AI Resume Match Scoring">
        <div className="space-y-3">
          <Bar label="Sarah Jenkins • AI Lead" value="98% Match" width="98%" color="from-emerald-400 via-teal-400 to-cyan-400" />
          <Bar label="David Miller • Full-Stack" value="92% Match" width="92%" color="from-purple-400 via-indigo-400 to-blue-400" />
          <Bar label="Elena Rostova • Frontend" value="86% Match" width="86%" color="from-indigo-500 to-purple-500" />
        </div>
      </MockShell>
    ),
  },
  {
    id: "hire",
    icon: Handshake,
    title: "You hire the right one",
    tag: "Hire",
    copy: "Conduct video interviews straight from candidate cards, evaluate with structured scorecards, and send automated offer letters with full audit trails.",
    visual: (
      <MockShell label="Offer Accepted">
        <div className="space-y-2">
          <Row left="Average Scorecard Rating" right="4.9 / 5.0 ★" statusColor="text-amber-300 bg-amber-950/60 border-amber-800/40" />
          <Row left="Panel Alignment" right="100% Agreed" statusColor="text-indigo-300 bg-indigo-950/60 border-indigo-800/40" />
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-3.5 py-2.5">
            <CalendarCheck size={15} className="shrink-0 text-emerald-400" />
            <span className="text-[11.5px] font-bold text-emerald-300">Offer Accepted • Starting Next Monday</span>
          </div>
        </div>
      </MockShell>
    ),
  },
];

function StepCard({ step, index }: { step: Step; index: number }) {
  const Icon = step.icon;

  return (
    <article className="group relative flex h-[min(520px,74vh)] w-[min(420px,80vw)] shrink-0 flex-col justify-between rounded-3xl border border-slate-800/90 bg-[#090d1b]/95 p-6 md:p-8 shadow-[0_15px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:border-purple-500/50 hover:shadow-[0_20px_60px_rgba(139,92,246,0.22)]">
      {/* Background Subtle Gradient Glow on Hover */}
      <div
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: "radial-gradient(circle at 50% 0%, rgba(139,92,246,0.12), transparent 70%)",
        }}
        aria-hidden
      />

      {/* Top Header Row */}
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="ai-mono inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-950/40 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-purple-300 shadow-sm">
            <Icon size={13} className="text-cyan-400" />
            {step.tag}
          </span>
          <div className="flex items-center gap-2.5">
            {step.soon ? <SoonBadge /> : null}
            <span className="ai-mono text-[14px] font-black tracking-wider text-slate-500 transition-colors group-hover:text-cyan-400">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
        </div>

        {/* Title & Copy */}
        <h3 className="ai-display mt-5 text-[1.4rem] font-extrabold leading-snug tracking-tight text-white transition-colors group-hover:text-purple-200 md:text-[1.6rem]">
          {step.title}
        </h3>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-400/90">{step.copy}</p>
      </div>

      {/* Visual Mockup Container */}
      <div className="my-4 min-h-0 flex-1 flex flex-col justify-center">{step.visual}</div>

      {/* Footer Link */}
      <div className="border-t border-slate-800/80 pt-4">
        <Link
          href="/book-a-demo"
          className="inline-flex items-center gap-2 text-[13px] font-bold tracking-wide text-purple-400 transition-colors group-hover:text-cyan-300"
        >
          <span>Explore step</span>
          <ArrowRight
            size={14}
            className="transition-transform duration-300 group-hover:translate-x-1"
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
  const [activeStepIndex, setActiveStepIndex] = useState(0);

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
              const stepIdx = Math.min(
                STEPS.length - 1,
                Math.floor(self.progress * STEPS.length),
              );
              setActiveStepIndex(stepIdx);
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

  const currentStep = STEPS[activeStepIndex] || STEPS[0];

  return (
    <section
      id="process"
      ref={pinRef}
      className="relative h-screen overflow-hidden border-y border-slate-800/80 bg-[#070913]"
    >
      {/* Background Laser Grid & Ambient Glows */}
      <div className="ai-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-150 w-225 -translate-x-1/2 -translate-y-1/2 opacity-30 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.3) 0%, rgba(59,130,246,0.2) 50%, transparent 75%)",
        }}
        aria-hidden
      />

      <div className="relative flex h-full flex-col justify-between">
        {/* Header Bar with Live Active Step Widget */}
        <div className="mx-auto w-full max-w-[1900px] shrink-0 px-5 pt-8 md:px-8 md:pt-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-500" />
                </span>
                <span className="ai-mono text-[11px] font-bold uppercase tracking-[0.22em] text-transparent bg-clip-text bg-linear-to-r from-purple-400 via-indigo-300 to-cyan-400">
                  HOW IT WORKS • 9-STEP RECRUITMENT PATH
                </span>
              </div>

              <h2 className="ai-display mt-2.5 text-[clamp(1.75rem,3.6vw,2.75rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-white">
                From first visit to first hire,{" "}
                <span className="bg-linear-to-r from-purple-400 via-indigo-300 to-blue-400 bg-clip-text text-transparent">
                  one seamless path
                </span>
              </h2>
            </div>

            {/* Active Step Indicator Pill Widget */}
            <div className="hidden sm:flex items-center gap-3 rounded-2xl border border-slate-800/90 bg-[#0a0e1e]/90 px-4 py-2.5 shadow-xl backdrop-blur-md">
              <div className="grid h-7 w-7 place-items-center rounded-xl bg-linear-to-r from-purple-600 to-blue-600 text-white shadow-sm">
                <Zap size={14} />
              </div>
              <div className="flex flex-col">
                <span className="ai-mono text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Active Phase {String(activeStepIndex + 1).padStart(2, "0")} / 09
                </span>
                <span className="text-[13px] font-bold text-cyan-300">
                  {currentStep.tag}: {currentStep.title}
                </span>
              </div>
            </div>
          </div>

          {/* Laser Progress Bar */}
          <div className="mt-5 h-0.75 w-full overflow-hidden rounded-full bg-slate-900 md:mt-7">
            <div
              ref={progressRef}
              className="h-full w-full origin-left scale-x-0 bg-linear-to-r from-purple-500 via-indigo-500 via-blue-500 to-cyan-400 shadow-[0_0_15px_rgba(99,102,241,0.8)]"
            />
          </div>
        </div>

        {/* Horizontal Card Track */}
        <div className="relative min-h-0 flex-1">
          <div
            ref={trackRef}
            className="absolute left-0 top-0 flex h-full w-max items-center gap-6 px-5 pb-8 pt-4 will-change-transform md:gap-7 md:px-8 md:pb-12"
          >
            {STEPS.map((step, index) => (
              <StepCard key={step.id} step={step} index={index} />
            ))}

            {/* Finale Action Card */}
            <div className="relative flex h-[min(520px,74vh)] w-[min(340px,75vw)] shrink-0 flex-col justify-center rounded-3xl border border-purple-500/60 bg-gradient-to-br from-[#130f30] via-[#090e21] to-[#070e24] p-8 shadow-[0_0_50px_rgba(139,92,246,0.3)] backdrop-blur-xl">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg">
                <Sparkles size={24} />
              </div>
              <p className="ai-mono text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-400">
                READY TO START?
              </p>
              <h3 className="ai-display mt-2 text-2xl lg:text-3xl font-extrabold tracking-tight text-white leading-tight">
                Transform your hiring pipeline today
              </h3>
              <p className="mt-3 text-[13.5px] leading-relaxed text-slate-300/80">
                Experience CUS Recruit live against your actual roles and team requirements.
              </p>
              <Link
                href="/book-a-demo"
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-blue-500 via-indigo-600 to-purple-600 px-6 py-3.5 text-[14px] font-bold uppercase tracking-wider text-white shadow-[0_0_30px_rgba(99,102,241,0.5)] transition-all duration-300 hover:scale-[1.03] hover:from-blue-400 hover:to-purple-500"
              >
                <span>Book a demo</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
