"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const HERO_STATS = [
  { value: "4M", label: "Candidates Processed", color: "text-cyan-400" },
  { value: "13K", label: "Recruiter Teams", color: "text-blue-400" },
  { value: "Agent-Ready", label: "AI Workflows", color: "text-purple-400", badge: true },
];

const PROMPTS = [
  {
    label: "Auto-Screening",
    text: "When candidates apply for Senior Engineer, evaluate experience, check tech stack fit, and update ATS stage...",
    output: {
      candidate: "Sarah Jenkins",
      role: "Senior Full-Stack Engineer",
      match: "96% High Fit",
      action: "Moved to Technical Interview • Calendar Invite Sent",
    },
  },
  {
    label: "Interview Prep",
    text: "Generate structured interview scorecards and custom coding assessment questions for Frontend Lead position...",
    output: {
      candidate: "Alex Rivera",
      role: "Frontend Team Lead",
      match: "94% Strong Match",
      action: "Scorecard & Zoom Room Provisioned • Team Notified",
    },
  },
  {
    label: "Candidate Sourcing",
    text: "Find passive AI engineers with 4+ yrs PyTorch & React experience, rank by github activity, and draft outreach...",
    output: {
      candidate: "Elena Rostova",
      role: "AI / ML Engineer",
      match: "98% Top Match",
      action: "Personalized Outreach Email Queued via AI Agent",
    },
  },
];

const BRANDS = [
  { name: "GRUBHUB", label: "Grubhub" },
  { name: "M&S", label: "Marks & Spencer" },
  { name: "Hilton", label: "Hilton Hotels" },
  { name: "MATTEL", label: "Mattel" },
  { name: "adidas", label: "Adidas" },
  { name: "Paul Smith", label: "Paul Smith" },
];

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activePromptIndex, setActivePromptIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  const currentPrompt = PROMPTS[activePromptIndex];

  // Typing effect for right-side visual mockup
  useEffect(() => {
    setTypedText("");
    setIsTyping(true);

    let charIndex = 0;
    const targetText = currentPrompt.text;

    const timer = setInterval(() => {
      if (charIndex <= targetText.length) {
        setTypedText(targetText.slice(0, charIndex));
        charIndex++;
      } else {
        setIsTyping(false);
        clearInterval(timer);
      }
    }, 28);

    return () => clearInterval(timer);
  }, [activePromptIndex, currentPrompt.text]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-hero='eyebrow']", { opacity: 0, y: 16, duration: 0.7 })
          .from("[data-hero='title']", { opacity: 0, y: 30, duration: 0.9 }, "-=0.45")
          .from("[data-hero='copy']", { opacity: 0, y: 24, duration: 0.8 }, "-=0.6")
          .from("[data-hero='actions']", { opacity: 0, y: 20, duration: 0.8 }, "-=0.55")
          .from("[data-hero='stat']", { opacity: 0, y: 18, duration: 0.7, stagger: 0.1 }, "-=0.5")
          .from("[data-hero='mockup']", { opacity: 0, scale: 0.96, x: 20, duration: 1.1 }, "-=0.7")
          .from("[data-hero='brands']", { opacity: 0, y: 20, duration: 0.8 }, "-=0.4");
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="ai-canvas relative overflow-hidden pb-16 pt-12 md:pb-24 md:pt-16">
      {/* Background Grids & Scenery Glows */}
      <div className="ai-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="ai-scanlines pointer-events-none absolute inset-0 opacity-40" aria-hidden />

      {/* Static Atmospheric Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/4 h-125 w-200 -translate-x-1/2 -translate-y-1/2 opacity-60 blur-[120px]"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(139,92,246,0.22) 0%, rgba(59,130,246,0.16) 50%, transparent 80%)",
        }}
      />

      <div
        className="pointer-events-none absolute left-1/2 top-0 h-px w-full max-w-5xl -translate-x-1/2 bg-linear-to-r from-transparent via-purple-500/40 via-blue-500/40 to-transparent"
        aria-hidden
      />

      <div className="mx-auto w-full max-w-350 px-5 sm:px-8 lg:px-12">
        {/* Main Split Grid (Left Text & Actions | Right Interactive Mockup) */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8 xl:gap-12">
          {/* LEFT SIDE: Copy & Call To Actions */}
          <div className="lg:col-span-6 xl:col-span-6">
            {/* Eyebrow Label */}
            <div data-hero="eyebrow" className="mb-4 inline-flex items-center">
              <span className="ai-mono text-[11px] font-bold uppercase tracking-[0.22em] text-transparent bg-clip-text bg-linear-to-r from-purple-400 via-indigo-300 to-blue-400">
                HIRING AND RECRUITMENT API PLATFORM
              </span>
            </div>

            {/* Headline */}
            <h1
              data-hero="title"
              className="ai-display text-[clamp(2.4rem,4.8vw,4.2rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-white"
            >
              The World’s Hiring <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-blue-400 bg-clip-text text-transparent">
                Pipelines Start Here
              </span>
            </h1>

            {/* Description Subtitle */}
            <p
              data-hero="copy"
              className="mt-6 max-w-xl text-[15px] leading-relaxed text-slate-300/85 sm:text-[17px]"
            >
              AI-native platform and workflow automation for sourcing, evaluating, and closing top candidates at scale.
            </p>

            {/* Action Buttons (Purple-Blue Gradient Fill & Pill Outline) */}
            <div data-hero="actions" className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/login"
                className="group relative inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 px-8 py-3.5 text-[13px] font-bold uppercase tracking-wider text-white shadow-[0_0_35px_rgba(99,102,241,0.45)] transition-all duration-300 hover:scale-[1.03] hover:from-blue-400 hover:to-purple-500 hover:shadow-[0_0_45px_rgba(139,92,246,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                <span>SIGN UP FOR FREE</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  <path
                    d="M2.5 7h9m0 0L8 3.5M11.5 7L8 10.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>

              <Link
                href="/book-a-demo"
                className="inline-flex items-center justify-center rounded-full border border-slate-700/90 bg-white/5 px-8 py-3.5 text-[13px] font-bold uppercase tracking-wider text-white backdrop-blur-md transition-all duration-300 hover:border-purple-400/80 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(168,85,247,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                CONTACT SALES
              </Link>
            </div>

            {/* Stat Metrics Bar */}
            <div
              data-hero="stat"
              className="mt-12 flex flex-wrap items-center gap-8 border-t border-slate-800/80 pt-8"
            >
              {HERO_STATS.map((stat) => (
                <div key={stat.label} className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className={`ai-display text-2xl lg:text-3xl font-black tracking-tight ${stat.color}`}>
                      {stat.value}
                    </span>
                    {stat.badge ? (
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-purple-500" />
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-1 text-[12px] font-medium text-slate-400/90">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT SIDE: Interactive AI Workflow Visual Mockup (Matching user reference) */}
          <div data-hero="mockup" className="lg:col-span-6 xl:col-span-6">
            <div className="relative mx-auto w-full max-w-[580px]">
              {/* Outer Glow Halo */}
              <div
                className="pointer-events-none absolute -inset-4 rounded-[32px] opacity-70 blur-2xl transition-all duration-500"
                style={{
                  background:
                    "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(139,92,246,0.32), rgba(59,130,246,0.22), transparent 70%)",
                }}
                aria-hidden
              />

              {/* Dark Double-Border Outer Container */}
              <div className="relative overflow-hidden rounded-[24px] border border-indigo-500/30 bg-[#090d18]/95 p-5 sm:p-7 shadow-[0_20px_70px_rgba(0,0,0,0.7)] backdrop-blur-xl">
                {/* Inner Window Frame */}
                <div className="relative min-h-[380px] rounded-2xl border border-slate-800/90 bg-[#050814] p-5 sm:p-6 shadow-inner flex flex-col justify-between">
                  {/* Top Bar / Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-800/60">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                      <span className="ai-mono ml-2 text-[11px] text-slate-500">
                        cusrecruit.ai / agent-workspace
                      </span>
                    </div>
                    <span className="ai-mono text-[10px] font-bold uppercase tracking-widest text-indigo-400 bg-indigo-950/60 border border-indigo-800/40 rounded-md px-2 py-0.5">
                      LIVE DEMO
                    </span>
                  </div>

                  {/* Centered Workflow Agent Gradient Badge (Exact match to reference image) */}
                  <div className="my-5 flex flex-col items-center">
                    <div className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-500 to-blue-500 px-5 py-2.5 shadow-[0_0_25px_rgba(139,92,246,0.45)]">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-white">
                        <path
                          d="M12 2L14.4 7.6L20 10L14.4 12.4L12 18L9.6 12.4L4 10L9.6 7.6L12 2Z"
                          fill="currentColor"
                        />
                        <path
                          d="M19 15L20.2 17.8L23 19L20.2 20.2L19 23L17.8 20.2L15 19L17.8 17.8L19 15Z"
                          fill="currentColor"
                        />
                      </svg>
                      <span className="text-[14px] font-bold tracking-wide text-white">Workflow Agent</span>
                    </div>

                    {/* Interactive Prompt Selector Tabs */}
                    <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                      {PROMPTS.map((p, idx) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => setActivePromptIndex(idx)}
                          className={`rounded-lg px-3 py-1 text-[11px] font-semibold transition-all duration-200 ${activePromptIndex === idx
                            ? "bg-indigo-600/40 text-purple-200 border border-indigo-500/60 shadow-sm"
                            : "bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800"
                            }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Light/Glow Prompt Input Box (Matching reference image) */}
                  <div className="relative rounded-2xl border border-cyan-400/30 bg-[#0f172a]/90 p-4 shadow-[0_0_30px_rgba(56,189,248,0.12)] transition-all hover:border-cyan-400/50">
                    <div className="min-h-[72px] pr-10 text-[14px] leading-relaxed text-slate-100 font-normal">
                      <span>{typedText}</span>
                      {isTyping ? (
                        <span className="inline-block h-4 w-0.5 translate-y-0.5 bg-cyan-400 animate-pulse ml-0.5" />
                      ) : null}
                    </div>

                    {/* Submit Button Icon with Up Arrow (Exact match to reference image) */}
                    <button
                      type="button"
                      onClick={() => setActivePromptIndex((prev) => (prev + 1) % PROMPTS.length)}
                      aria-label="Submit prompt"
                      className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md transition-all hover:scale-105 hover:from-blue-400 hover:to-indigo-500 active:scale-95"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path
                          d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* Live Execution Output Step Result Card */}
                  <div className="mt-4 rounded-xl border border-slate-800/80 bg-[#090e1c] p-3.5 text-xs">
                    <div className="flex items-center justify-between text-slate-400 border-b border-slate-800/60 pb-2">
                      <span className="flex items-center gap-1.5 font-medium text-emerald-400">
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                          <circle cx="8" cy="8" r="7" fill="#10B981" fillOpacity="0.2" />
                          <path
                            d="M5 8L7 10L11 6"
                            stroke="#10B981"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        Agent Executing
                      </span>
                      <span className="ai-mono text-[10px] text-purple-300 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-800/30">
                        {currentPrompt.output.match}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-white text-[13px]">{currentPrompt.output.candidate}</p>
                        <p className="text-[11px] text-slate-400">{currentPrompt.output.role}</p>
                      </div>
                      <span className="text-[11px] text-indigo-300/90 max-w-[200px] text-right truncate">
                        {currentPrompt.output.action}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM BRAND LOGOS STRIP (Directly under split hero as in reference image) */}
        <div data-hero="brands" className="mt-20 border-t border-slate-800/70 pt-10">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-400/70">
            Trusted by hiring leaders at high-growth organizations
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-8 sm:gap-14 md:gap-20">
            {BRANDS.map((brand) => (
              <div
                key={brand.name}
                className="group flex items-center transition-all duration-300 hover:scale-105"
              >
                <span className="ai-display text-lg sm:text-xl font-bold tracking-tight text-slate-400/60 transition-colors duration-300 group-hover:text-slate-200">
                  {brand.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
