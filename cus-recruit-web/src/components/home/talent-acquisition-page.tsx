"use client";

import Image from "next/image";
import Link from "next/link";

import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { jakarta } from "@/components/home/landing/product-ui";

const MONO = "font-[family-name:var(--font-geist-mono)]";

const AVATARS = ["bg-[#A78BFA]", "bg-[#FA9A9A]", "bg-[#E9A0F5]", "bg-[#9BE8F8]"];

const BENEFITS = [
  "Monitor active jobs and applications",
  "Keep track of upcoming interviews",
  "Monitor active jobs and applications",
];

const STEPS = [
  { title: "Review Hiring Overview", color: "#FF9466" },
  { title: "Track Application Activity", color: "#A3A3F5" },
  { title: "Manage Daily Schedule", color: "#9AFDB2" },
  { title: "Monitor Team Activity", color: "#FDEBA1" },
];

const WORKSPACE = [
  {
    title: "Hiring Overview",
    desc: "See your hiring pipeline at a glance, track open positions, active candidates, and hiring progress.",
    card: "bg-white text-[#1F1F22]",
    tag: "text-[#8B5CF6]",
    body: "text-[#5E5D66]",
  },
  {
    title: "Candidate Activity",
    desc: "Know what's happening with every candidate. Monitor applicants, pipeline movement, and candidate status updates.",
    card: "bg-[#2C2C30] text-white",
    tag: "text-[#A78BFA]",
    body: "text-[#B9B8C0]",
  },
  {
    title: "Interviews & Schedule",
    desc: "Keep every interview and follow-up on track. View upcoming interviews, tasks, and important hiring deadlines.",
    card: "bg-[#8B5CF6] text-white",
    tag: "text-[#F1EBFF]",
    body: "text-[#F1EBFF]",
  },
  {
    title: "Team Activity",
    desc: "Stay aligned with your hiring team. See recruiter and hiring manager activity, updates, and pending actions.",
    card: "bg-[#2C2C30] text-white",
    tag: "text-[#A78BFA]",
    body: "text-[#B9B8C0]",
  },
];

const CARD = "rounded-2xl bg-white shadow-[0_12px_30px_rgba(31,31,34,.12)]";

function HiringGlance() {
  const bars = [40, 62, 48, 80, 56, 92, 70];
  const pipeline = [
    ["Applied", 100, "#A78BFA"],
    ["Screening", 64, "#FA9A9A"],
    ["Interview", 38, "#E9A0F5"],
    ["Offer", 14, "#5CC9E0"],
  ] as const;
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        {[
          ["OPEN ROLES", "24", "▲ 4 this week"],
          ["CANDIDATES", "1,284", "▲ 12%"],
        ].map(([l, v, d]) => (
          <div key={l} className={`${CARD} flex flex-col gap-1 p-4`}>
            <span className={`${MONO} text-[10px] tracking-[0.08em] text-[#6B6A72]`}>{l}</span>
            <span className="text-3xl font-extrabold tracking-[-0.03em]">{v}</span>
            <span className="text-[11px] font-semibold text-[#1E8A4A]">{d}</span>
          </div>
        ))}
      </div>
      <div className={`${CARD} flex flex-col gap-3 p-4`}>
        <div className="flex justify-between text-xs font-bold">
          <span>Applications</span>
          <span className={`${MONO} text-[10px] font-normal text-[#6B6A72]`}>LAST 7 DAYS</span>
        </div>
        <div className="flex h-[110px] items-end gap-2">
          {bars.map((h, i) => (
            <div
              key={i}
              className={`flex-1 rounded-t-md rounded-b-[2px] ${i === 5 ? "bg-[#8B5CF6]" : "bg-[#E4DBFD]"}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <div className={`${MONO} flex justify-between text-[10px] text-[#9A99A3]`}>
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <span key={i}>{d}</span>
          ))}
        </div>
      </div>
      <div className={`${CARD} flex flex-1 flex-col gap-3 p-4`}>
        <span className="text-xs font-bold">Pipeline</span>
        {pipeline.map(([n, v, c]) => (
          <div key={n} className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>{n}</span>
              <span className="text-[#6B6A72]">{v}%</span>
            </div>
            <div className="h-2 rounded-full bg-[#F1EEF7]">
              <div className="h-full rounded-full" style={{ width: `${v}%`, background: c }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ApplicationFeed() {
  const rows = [
    ["AK", "Aisha Khan", "UI Designer", "New", "#FDEBA1", "bg-[#EDE6FF] text-[#6D3FE0]", 1],
    ["RM", "Rohan Mehta", "Backend Dev", "Review", "#9BE8F8", "bg-[#FFE9D9] text-[#B4521F]", 0.9],
    ["SL", "Sara Lee", "HR Executive", "Shortlist", "#9AFDB2", "bg-[#DDF8E6] text-[#1E7A42]", 0.75],
  ] as const;
  return (
    <div className="flex flex-1 flex-col justify-center gap-2">
      {rows.map(([i, n, r, b, c, bc, o]) => (
        <div key={n} className={`${CARD} flex items-center gap-2.5 p-2.5`} style={{ opacity: o }}>
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
            style={{ background: c }}
          >
            {i}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-xs font-bold">{n}</span>
            <span className="truncate text-[10px] text-[#6B6A72]">{r}</span>
          </div>
          <span className={`whitespace-nowrap rounded-full px-2 py-[3px] text-[10px] font-bold ${bc}`}>{b}</span>
        </div>
      ))}
    </div>
  );
}

function DailySchedule() {
  const rows = [
    ["09:30", "Screening call", "Aisha K.", "#8B5CF6", true],
    ["11:00", "Tech interview", "Rohan M.", "#FA9A9A", false],
    ["14:00", "Panel review", "Sara L.", "#5CC9E0", false],
  ] as const;
  return (
    <div className="flex flex-1 flex-col justify-center gap-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold">Today</span>
        <span className="whitespace-nowrap rounded-full bg-[#1F1F22] px-2 py-[3px] text-[10px] font-bold text-white">
          3 interviews
        </span>
      </div>
      {rows.map(([t, n, w, c, on]) => (
        <div key={t} className="grid grid-cols-[40px_1fr] items-stretch gap-2">
          <span className={`${MONO} pt-2 text-[10px] text-[#6A2A78]`}>{t}</span>
          <div
            className={`flex flex-col gap-0.5 rounded-xl border-l-[3px] px-2.5 py-2 ${
              on ? "bg-white shadow-[0_12px_30px_rgba(31,31,34,.12)]" : "bg-white/55"
            }`}
            style={{ borderLeftColor: c }}
          >
            <span className="text-[11px] font-bold">{n}</span>
            <span className="text-[10px] text-[#6B6A72]">{w}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function TeamActivity() {
  const feed = [
    ["NJ", "#A78BFA", "Neha", "moved Aisha to", "Interview", "2m"],
    ["DP", "#FA9A9A", "Dev", "left feedback on Rohan", "", "18m"],
    ["MS", "#FDEBA1", "Maya", "published", "UI Designer", "1h"],
  ] as const;
  const dots = ["#A78BFA", "#FA9A9A", "#FDEBA1", "#9AFDB2"];
  return (
    <div className="grid min-w-0 gap-3 sm:grid-cols-2">
      <div className={`${CARD} flex flex-col gap-3 p-4`}>
        {feed.map(([i, c, n, t, b, ago]) => (
          <div key={n} className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
              style={{ background: c }}
            >
              {i}
            </span>
            <span className="min-w-0 flex-1 text-xs leading-[1.35]">
              <b>{n}</b> {t} {b && <b>{b}</b>}
            </span>
            <span className={`${MONO} whitespace-nowrap text-[10px] text-[#9A99A3]`}>{ago}</span>
          </div>
        ))}
      </div>
      <div className={`${CARD} flex flex-col justify-between gap-3 p-4`}>
        <div className="flex flex-col gap-1">
          <span className={`${MONO} text-[10px] tracking-[0.08em] text-[#6B6A72]`}>PENDING ACTIONS</span>
          <span className="text-3xl font-extrabold tracking-[-0.03em]">7</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex">
            {dots.map((c, i) => (
              <span
                key={c}
                className={`h-[30px] w-[30px] rounded-full border-2 border-white ${i > 0 ? "-ml-2.5" : ""}`}
                style={{ background: c }}
              />
            ))}
            <span className="-ml-2.5 flex h-[30px] w-[30px] items-center justify-center rounded-full border-2 border-white bg-[#1F1F22] text-[10px] font-bold text-white">
              +5
            </span>
          </div>
          <span className="whitespace-nowrap rounded-full bg-[#DDF8E6] px-2 py-[3px] text-[10px] font-bold text-[#1E7A42]">
            9 online
          </span>
        </div>
      </div>
    </div>
  );
}

const STEP_CARD = "rounded-[10px] bg-white text-[#1F1F22] shadow-[0_8px_20px_rgba(31,31,34,.15)]";

function StepMock({ n }: { n: number }) {
  if (n === 0) {
    const bars = [30, 55, 40, 75, 60, 95, 70, 85];
    return (
      <div className="grid w-full grid-cols-3 gap-1.5">
        {[
          ["24", "Roles"],
          ["1.2k", "Apps"],
          ["86", "Hires"],
        ].map(([v, l]) => (
          <div key={l} className={`${STEP_CARD} flex flex-col gap-0.5 p-2`}>
            <span className="text-[15px] font-bold leading-none">{v}</span>
            <span className="text-[9px] text-[#8A5A44]">{l}</span>
          </div>
        ))}
        <div className={`${STEP_CARD} col-span-3 flex h-11 items-end gap-1 p-2`}>
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-[3px]"
              style={{ height: `${h}%`, background: i === 5 ? "#FF9466" : "#FFE1D3" }}
            />
          ))}
        </div>
      </div>
    );
  }
  if (n === 1) {
    const rows = [
      ["#FDEBA1", "New", 1],
      ["#9AFDB2", "Review", 0.85],
      ["#FA9A9A", "Shortlist", 0.7],
    ] as const;
    return (
      <div className="flex w-full flex-col gap-1.5">
        {rows.map(([c, b, o]) => (
          <div key={b} className={`${STEP_CARD} flex items-center gap-2 px-2 py-1.5`} style={{ opacity: o }}>
            <span className="h-5 w-5 shrink-0 rounded-full" style={{ background: c }} />
            <span className="flex flex-1 flex-col gap-[3px]">
              <span className="h-[5px] w-[70%] rounded-full bg-[#1F1F22]" />
              <span className="h-1 w-[45%] rounded-full bg-[#D9D8DE]" />
            </span>
            <span className="rounded-full bg-[#EDE6FF] px-1.5 py-0.5 text-[8px] font-bold text-[#5B3BC4]">{b}</span>
          </div>
        ))}
      </div>
    );
  }
  if (n === 2) {
    const days = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
    return (
      <div className={`${STEP_CARD} flex w-full flex-col gap-1.5 p-2`}>
        <div className="flex justify-between text-[9px] font-bold">
          <span>November</span>
          <span className="text-[#1E7A42]">● 3 today</span>
        </div>
        <div className="grid grid-cols-7 gap-[3px]">
          {days.map((d) => (
            <span
              key={d}
              className={`flex aspect-square items-center justify-center rounded text-[8px] font-bold ${
                d === 7 ? "bg-[#1F1F22] text-white" : [5, 11, 14].includes(d) ? "bg-[#9AFDB2]" : "bg-[#F1F5F2]"
              }`}
            >
              {d}
            </span>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="flex">
        {["#A78BFA", "#FA9A9A", "#9AFDB2", "#9BE8F8"].map((c, i) => (
          <span
            key={c}
            className={`h-9 w-9 rounded-full border-[3px] border-white shadow-[0_6px_14px_rgba(31,31,34,.15)] ${i > 0 ? "-ml-3" : ""}`}
            style={{ background: c }}
          />
        ))}
      </div>
      <div className={`${STEP_CARD} flex items-center gap-1.5 px-2.5 py-1.5`}>
        <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#8B5CF6] text-[8px] text-white">
          ✓
        </span>
        <span className="whitespace-nowrap text-[9px] font-bold">12 updates today</span>
      </div>
    </div>
  );
}

export function TalentAcquisitionPage() {
  return (
    <div className="min-h-screen bg-[#F6F5F8] text-[#1F1F22] antialiased">
      <LandingNavbar />
      <div className="px-6 sm:px-10 lg:px-14">
        <main className="mx-auto flex w-full max-w-[1428px] flex-col gap-[clamp(72px,9vw,128px)] pb-12 pt-12">
        {/* Hero */}
        <section className="grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-7">
            <Link
              href="/"
              aria-label="Back to home"
              className={`${MONO} self-start whitespace-nowrap rounded-full bg-[#1F1F22] px-3 py-1.5 text-[11px] font-bold tracking-[0.08em] text-white transition hover:bg-[#8B5CF6]`}
            >
              SOLUTIONS / TALENT ACQUISITION
            </Link>
            <h1 className="text-[clamp(44px,6vw,76px)] font-bold leading-[1.02] tracking-[-0.035em] [text-wrap:balance]">
              Your entire hiring operation. <span className="text-[#8B5CF6]">One clear view.</span>
            </h1>
            <p className="max-w-[440px] text-lg leading-[1.55] text-[#5E5D66] [text-wrap:pretty]">
              Manage jobs, candidates, and interviews while tracking your entire hiring pipeline in one place.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#capabilities"
                className="whitespace-nowrap rounded-xl bg-[#8B5CF6] px-6 py-[15px] text-[15px] font-semibold text-white transition hover:bg-[#6D3FE0]"
              >
                Explore Dashboard
              </a>
              <Link
                href="/book-a-demo"
                className="whitespace-nowrap rounded-xl border-[1.5px] border-[#1F1F22] px-6 py-3.5 text-[15px] font-semibold text-[#1F1F22] transition hover:bg-[#1F1F22] hover:text-white"
              >
                Book a Demo
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex">
                {AVATARS.map((c, i) => (
                  <span
                    key={c}
                    className={`h-7 w-7 rounded-full border-2 border-[#F6F5F8] ${c} ${i > 0 ? "-ml-2" : ""}`}
                  />
                ))}
              </div>
              <span className="text-[13px] text-[#6B6A72]">Trusted by 35k+ Companies Globally</span>
            </div>
          </div>

          <div className="flex flex-col gap-6 rounded-[28px] bg-[#8B5CF6] p-7 text-white">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className={`${MONO} text-[11px] tracking-[0.1em] opacity-85`}>CUS RECRUIT</span>
                <div className="text-[28px] font-bold leading-[1.1] tracking-[-0.02em]">
                  Complete
                  <br />
                  Hiring Visibility
                </div>
              </div>
              <Link
                href="/book-a-demo"
                className="rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-[#1F1F22]"
              >
                Discover More →
              </Link>
            </div>
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#F4F0FF]">
              <Image
                src="/product/dashboard-preview.png"
                alt="CUS Recruit dashboard"
                fill
                sizes="(max-width: 1024px) 100vw, 600px"
                className="object-cover object-top"
                priority
              />
            </div>
            <p className="max-w-[380px] text-sm leading-normal opacity-90">
              Every hiring input, right where you need it, organized for your hiring team.
            </p>
          </div>
        </section>

        {/* Benefit */}
        <section className="grid gap-10 border-t border-[#E1DFE6] pt-12 lg:grid-cols-3">
          <div className="flex flex-col gap-3.5">
            <span className={`${MONO} text-xs tracking-[0.08em] text-[#8B5CF6]`}>● THE BENEFIT</span>
            <h2 className="text-[clamp(32px,3.6vw,44px)] font-bold leading-[1.08] tracking-[-0.03em]">
              Explore our <span className="text-[#8B5CF6]">flexible of</span> activity.
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
            {BENEFITS.map((b, i) => (
              <div
                key={i}
                className="flex flex-col gap-10 rounded-[18px] border border-[#E7E5EC] bg-white p-6"
              >
                <span className={`${MONO} text-[13px] text-[#8B5CF6]`}>0{i + 1}</span>
                <span className="text-[17px] font-semibold leading-[1.35]">{b}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Key capabilities */}
        <section id="capabilities" className="flex scroll-mt-28 flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex max-w-[760px] flex-col gap-[18px]">
              <span className="self-start rounded-full bg-[#1F1F22] px-3 py-1.5 text-[11px] font-semibold tracking-[0.08em] text-white">
                KEY CAPABILITIES
              </span>
              <h2 className="text-[clamp(26px,3vw,38px)] font-bold leading-[1.15] tracking-[-0.025em] [text-wrap:pretty]">
                <span className="text-[#8B5CF6]">Everything your hiring team needs to</span> manage recruitment,
                track applications, stay organized, and keep{" "}
                <span className="text-[#9A99A3]">every hiring activity</span> moving forward all in one
                centralized platform.
              </h2>
            </div>
            <span className="max-w-[380px] text-sm leading-normal text-[#6B6A72]">
              Designed to make hiring easier.
            </span>
          </div>

          <div className="grid auto-rows-[minmax(240px,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex min-h-[496px] flex-col gap-4 rounded-3xl bg-[#A78BFA] p-6 lg:row-span-2">
              <span className="text-xl font-bold">Hiring at a glance</span>
              <HiringGlance />
            </div>
            <div className="flex flex-col gap-4 rounded-3xl bg-[#FA9A9A] p-6">
              <span className="text-xl font-bold">Application Feed</span>
              <ApplicationFeed />
            </div>
            <div className="flex flex-col gap-4 rounded-3xl bg-[#E9A0F5] p-6">
              <span className="text-xl font-bold">Daily Schedule</span>
              <DailySchedule />
            </div>
            <div className="flex flex-col gap-4 rounded-3xl bg-[#9BE8F8] p-6 sm:col-span-2">
              <span className="text-xl font-bold">Team Activity</span>
              <TeamActivity />
            </div>
          </div>
        </section>

        {/* Pipeline steps */}
        <section className="flex flex-col gap-[clamp(40px,5vw,72px)] overflow-hidden rounded-[32px] bg-[#1F1F22] p-[clamp(28px,4vw,64px)] text-white">
          <div className="grid items-end gap-8 lg:grid-cols-2">
            <div className="flex flex-col gap-5">
              <span className="self-start whitespace-nowrap rounded-full bg-[#8B5CF6] px-3 py-1.5 text-[11px] font-semibold tracking-[0.08em]">
                4 STEPS
              </span>
              <h2 className="text-[clamp(32px,4.4vw,58px)] font-bold leading-[1.04] tracking-[-0.035em] [text-wrap:balance]">
                Get a clear view of your <span className="text-[#A78BFA]">hiring pipeline</span>, candidate
                progress, and team activities.
              </h2>
            </div>
            <p className="max-w-[400px] text-[clamp(18px,1.8vw,22px)] font-medium leading-[1.4] text-[#9A99A3]">
              Everything you need to keep <span className="text-white">hiring moving forward.</span>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <div key={s.title} className="flex flex-col gap-7 pt-2">
                <div className="flex items-center">
                  <span
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-base font-extrabold text-[#1F1F22]"
                    style={{
                      background: s.color,
                      boxShadow: `0 0 0 8px ${s.color}33, 0 0 0 16px ${s.color}14`,
                    }}
                  >
                    0{i + 1}
                  </span>
                  <span
                    className="h-0.5 flex-1"
                    style={{
                      background:
                        i < STEPS.length - 1
                          ? `repeating-linear-gradient(90deg, ${s.color} 0 8px, transparent 8px 14px)`
                          : "transparent",
                    }}
                  />
                </div>
                <div className="flex min-h-[260px] flex-col justify-between gap-6 rounded-[22px] border border-[#3A3A40] bg-[#2A2A2F] p-6">
                  <div
                    className="flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl p-3.5"
                    style={{ background: s.color }}
                  >
                    <StepMock n={i} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span
                      className={`${MONO} whitespace-nowrap text-[11px] tracking-[0.1em]`}
                      style={{ color: s.color }}
                    >
                      STEP 0{i + 1}
                    </span>
                    <span className="max-w-[200px] text-[22px] font-bold leading-[1.2] tracking-[-0.02em]">
                      {s.title}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Hiring workspace */}
        <section className="flex flex-col gap-10 rounded-[32px] bg-[#1F1F22] p-[clamp(28px,4vw,56px)] text-white">
          <div className="flex flex-col gap-[18px]">
            <span className="self-start rounded-full bg-[#8B5CF6] px-3 py-1.5 text-[11px] font-semibold tracking-[0.08em]">
              YOUR HIRING WORKSPACE
            </span>
            <h2 className="max-w-[640px] text-[clamp(28px,3.4vw,44px)] font-medium leading-[1.1] tracking-[-0.025em]">
              Everything you need to manage hiring, at a glance.
            </h2>
          </div>
          <div className={`${jakarta.className} grid gap-4 sm:grid-cols-2 lg:grid-cols-4`}>
            {WORKSPACE.map((w) => (
              <div key={w.title} className={`flex min-h-[240px] flex-col gap-3 rounded-[20px] p-7 ${w.card}`}>
                <span className={`${MONO} text-xs ${w.tag}`}>● LIVE</span>
                <span className="max-w-[200px] text-[22px] font-semibold leading-[1.25] tracking-[-0.02em]">{w.title}</span>
                <p className={`max-w-[200px] text-[15px] leading-[1.55] tracking-[-0.01em] ${w.body}`}>{w.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className={`${jakarta.className} grid items-center gap-8 lg:grid-cols-2`}>
          <h2 className="max-w-[460px] text-[clamp(38px,4.6vw,62px)] font-semibold leading-[1.02] tracking-[-0.055em]">
            See your hiring operation in <span className="text-[#8B5CF6]">one clear view.</span>
          </h2>
          <div className="flex flex-col items-start gap-5">
            <p className="max-w-[400px] text-[17px] leading-[1.6] tracking-[-0.01em] text-[#5E5D66]">
              Explore the CUS Recruit dashboard and see how jobs, candidates and recruitment activity come
              together.
            </p>
            <Link
              href="/book-a-demo"
              className="whitespace-nowrap rounded-xl bg-[#1F1F22] px-6 py-[15px] text-[15px] font-semibold text-white transition hover:bg-[#8B5CF6]"
            >
              Explore the Dashboard →
            </Link>
          </div>
        </section>
      </main>
      </div>
      <LandingFooter />
    </div>
  );
}
