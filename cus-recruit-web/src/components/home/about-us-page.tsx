"use client";

import Link from "next/link";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { LandingFooter } from "@/components/home/landing/landing-footer";

const STATS = [
  { value: "45%", label: "Faster time-to-hire", detail: "Automated pipelines & scheduling" },
  { value: "10,000+", label: "Candidates evaluated", detail: "Across fast-growing teams" },
  { value: "99.4%", label: "Platform uptime", detail: "Enterprise-grade reliability" },
  { value: "4.9 / 5", label: "Recruiter satisfaction", detail: "Loved by hiring teams" },
];

const VALUES = [
  {
    title: "Humanity First",
    desc: "Technology should empower human judgment, not replace empathy. We build tools that keep candidate relationships personal and authentic.",
    iconBg: "bg-blue-50 text-blue-600 border border-blue-100",
    badge: "Empathy",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
  {
    title: "Radical Simplicity",
    desc: "Legacy software is weighed down with clutter. We relentlessly strip away friction so hiring managers and recruiters can move in lockstep.",
    iconBg: "bg-emerald-50 text-emerald-600 border border-emerald-100",
    badge: "Clarity",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: "Velocity Without Chaos",
    desc: "High performers get snapped up in days. Our structured scorecards, instant notes, and real-time alerts ensure you never lose your top pick.",
    iconBg: "bg-amber-50 text-amber-600 border border-amber-100",
    badge: "Speed",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    title: "Fairness & Precision",
    desc: "Structured rubrics and blind evaluation tools remove unconscious bias, giving every candidate an equitable chance to shine.",
    iconBg: "bg-purple-50 text-purple-600 border border-purple-100",
    badge: "Integrity",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
      </svg>
    ),
  },
  {
    title: "Candidate Dignity",
    desc: "No applicant should disappear into a void. Automated yet thoughtful communications ensure every candidate feels valued and respected.",
    iconBg: "bg-rose-50 text-rose-600 border border-rose-100",
    badge: "Respect",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    title: "Built to Scale",
    desc: "From your very first hire to 1,000+ member engineering orgs, CUS Recruit adapts flexibly with custom stages, roles, and integrations.",
    iconBg: "bg-indigo-50 text-indigo-600 border border-indigo-100",
    badge: "Growth",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
  },
];

const PILLARS = [
  {
    number: "01",
    title: "One Unbroken Hiring Pipeline",
    desc: "Replace fragmented Google Sheets, Slack channels, and isolated emails with a single collaborative dashboard where your entire interview panel stays aligned.",
  },
  {
    number: "02",
    title: "Intelligent AI Assistance",
    desc: "Automate resume screening, instant score summarization, and interview scheduling so talent partners can focus on talking to the right candidates.",
  },
  {
    number: "03",
    title: "Delightful Candidate Experience",
    desc: "Give applicants a polished, responsive career portal with real-time updates and seamless mobile applications that make your employer brand shine.",
  },
];

export function AboutUsPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased selection:bg-blue-100 selection:text-blue-900">
      <LandingNavbar />

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-slate-50/70 via-white to-white pt-14 pb-16 sm:pt-20 sm:pb-24">
          <div className="mx-auto max-w-[1540px] px-6 sm:px-10 lg:px-14">
            <div className="mx-auto max-w-4xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
                About CUS Recruit
              </div>

              <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl sm:leading-[1.12]">
                We build recruitment software for companies that value{" "}
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  people over paperwork
                </span>
                .
              </h1>

              <p className="mt-6 text-lg sm:text-xl leading-relaxed text-slate-600 max-w-2xl mx-auto">
                CUS Recruit was born from a fundamental frustration: hiring is the single most important driver of company success, yet hiring software has remained slow, chaotic, and clunky. We are here to change that.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/book-a-demo"
                  className="rounded-lg bg-[#0B132B] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition-all active:scale-[0.98]"
                >
                  Book a demo
                </Link>
                <Link
                  href="/pricing"
                  className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  View pricing
                </Link>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="mt-16 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#ECEFF5] bg-[#FEFEFE] p-6 text-center shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow"
                >
                  <p className="text-3xl sm:text-4xl font-extrabold text-[#0B132B] tracking-tight">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-sm sm:text-base font-semibold text-slate-800">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Our Mission & Story */}
        <section className="py-16 sm:py-24 border-t border-slate-100 bg-white">
          <div className="mx-auto max-w-[1540px] px-6 sm:px-10 lg:px-14">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16 items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Our Mission
                </span>
                <h2 className="mt-3 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-snug">
                  Transforming hiring from a stressful chore into a competitive advantage
                </h2>
                <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-600">
                  <p>
                    Every thriving business starts with exceptional people. Yet for years, talent acquisition teams, founders, and hiring managers have had to wrestle with outdated ATS platforms designed for 2005 compliance rather than 2026 velocity.
                  </p>
                  <p>
                    Candidates sat in unresponsive queues, interview panels lacked standardized scorecards, and hiring leaders operated in the dark without accurate funnel insights.
                  </p>
                  <p className="font-medium text-slate-900">
                    CUS Recruit unites the entire hiring journey into a clean, modern workspace. We combine intuitive candidate tracking with automated screening rubrics, transparent candidate portals, and team collaboration that simply feels effortless.
                  </p>
                </div>

                <div className="mt-8 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                    CUS
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">CUS Recruit Core Team</p>
                    <p className="text-xs text-slate-500">Committed to frictionless talent acquisition</p>
                  </div>
                </div>
              </div>

              {/* Three Pillars Card */}
              <div className="space-y-4">
                {PILLARS.map((pillar) => (
                  <div
                    key={pillar.number}
                    className="group relative rounded-2xl border border-[#ECEFF5] bg-[#FEFEFE] p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-xl font-bold text-blue-600/70 font-mono">
                        {pillar.number}
                      </span>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {pillar.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {pillar.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="py-16 sm:py-24 bg-slate-50/50 border-t border-slate-100">
          <div className="mx-auto max-w-[1540px] px-6 sm:px-10 lg:px-14">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                What Guides Us
              </span>
              <h2 className="mt-3 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                The core principles behind everything we engineer
              </h2>
              <p className="mt-4 text-base text-slate-600">
                These six values guide every product decision, feature rollout, and customer interaction.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {VALUES.map((v) => (
                <div
                  key={v.title}
                  className="rounded-2xl border border-[#ECEFF5] bg-[#FEFEFE] p-7 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className={`grid h-11 w-11 place-content-center rounded-xl ${v.iconBg}`}>
                        {v.icon}
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {v.badge}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-slate-900">
                      {v.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {v.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-16 sm:py-24 bg-white border-t border-slate-100">
          <div className="mx-auto max-w-[1540px] px-6 sm:px-10 lg:px-14">
            <div className="relative overflow-hidden rounded-3xl bg-[#0B132B] px-8 py-14 sm:px-14 sm:py-20 text-white shadow-xl">
              {/* Background Glow */}
              <div
                className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -left-20 -bottom-20 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative max-w-3xl">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  Ready to upgrade your talent pipeline?
                </span>
                <h2 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                  Start hiring top candidates without the friction.
                </h2>
                <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  See how CUS Recruit simplifies candidate sourcing, interview scheduling, and team evaluations from day one.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href="/book-a-demo"
                    className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-all active:scale-[0.98]"
                  >
                    Schedule a personalized demo
                  </Link>
                  <Link
                    href="/pricing"
                    className="rounded-lg border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                  >
                    See plans & pricing
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
