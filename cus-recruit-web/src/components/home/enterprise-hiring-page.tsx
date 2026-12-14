"use client";

import Link from "next/link";

import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";

const MONO = "font-[family-name:var(--font-geist-mono)]";

const CHALLENGES = [
  "Multiple open job positions",
  "Complex candidate pipelines",
  "Limited recruitment visibility",
];

const TOOLS = [
  {
    title: "Hiring Dashboard",
    desc: "Keep your recruitment activities organized in one workspace.",
    card: "border border-[#ECEAF0] bg-white text-[#1E1E22]",
    num: "text-[#8B5CF6]",
    body: "text-[#6B6A72]",
  },
  {
    title: "Application Management",
    desc: "Manage candidate and job information with a structured process.",
    card: "bg-[#1E1E22] text-white",
    num: "text-[#A78BFA]",
    body: "text-[#B9B8C0]",
  },
  {
    title: "Recruitment Analytics",
    desc: "Get better visibility into your hiring activities.",
    card: "border border-[#ECEAF0] bg-white text-[#1E1E22]",
    num: "text-[#8B5CF6]",
    body: "text-[#6B6A72]",
  },
];

/* ---------- Hero dashboard ---------- */
function HeroDashboard() {
  const stats = [
    ["Open roles", "36", "bg-[#EDE6FF]"],
    ["Candidates", "1,284", "bg-[#FFE9E9]"],
    ["Hiring teams", "8", "bg-[#DDF6FB]"],
  ];
  const depts = [
    ["Engineering", 14, 88, "#8B5CF6"],
    ["Sales", 9, 60, "#FA9A9A"],
    ["Operations", 7, 48, "#8EE6FB"],
    ["Marketing", 6, 36, "#9AFDB2"],
  ] as const;
  const people = [
    ["AK", "Aisha Khan", "Eng · Interview", "#A78BFA"],
    ["DM", "Daniel Moore", "Sales · Screening", "#FDEBA1"],
    ["SR", "Sara Ruiz", "Ops · Offer", "#9AFDB2"],
  ];
  return (
    <div className="flex min-h-[300px] overflow-hidden rounded-2xl bg-[#1E1E22]">
      <div className="flex w-[7%] min-w-8 flex-col items-center gap-2.5 py-3">
        <span className="size-3.5 rounded bg-[#8B5CF6]" />
        <span className="size-3 rounded bg-[#44444B]" />
        <span className="size-3 rounded bg-[#44444B]" />
        <span className="size-3 rounded bg-[#44444B]" />
      </div>
      <div className="flex flex-1 flex-col gap-3 bg-white p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold">Enterprise Hiring Overview</span>
          <span className="rounded-full bg-[#EDE6FF] px-2 py-0.5 text-[7px] text-[#6D3FE0]">All departments</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {stats.map(([l, v, c]) => (
            <div key={l} className={`flex flex-col gap-0.5 rounded-lg p-2 ${c}`}>
              <span className="text-[7px] text-[#6B6A72]">{l}</span>
              <span className="text-base font-extrabold leading-none">{v}</span>
            </div>
          ))}
        </div>
        <div className="grid flex-1 grid-cols-2 gap-2.5 rounded-lg bg-[#FAF9FC] p-2.5">
          <div className="flex flex-col gap-2">
            <span className="text-[8px] font-bold">Roles by department</span>
            {depts.map(([l, n, w, c]) => (
              <div key={l} className="flex flex-col gap-0.5">
                <div className="flex justify-between text-[7px] text-[#6B6A72]">
                  <span>{l}</span>
                  <span className="font-semibold text-[#1E1E22]">{n}</span>
                </div>
                <div className="h-[3px] rounded-full bg-[#ECEAF0]">
                  <div className="h-full rounded-full" style={{ width: `${w}%`, background: c }} />
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-[8px] font-bold">Pipeline activity</span>
            {people.map(([i, n, r, c]) => (
              <div key={n} className="flex items-center gap-1.5">
                <span
                  className="flex size-4 shrink-0 items-center justify-center rounded-full text-[5px] font-bold"
                  style={{ background: c }}
                >
                  {i}
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[7px] font-semibold">{n}</span>
                  <span className="text-[5px] text-[#8A8992]">{r}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Capability tiles ---------- */
const PILL = "self-start rounded-full bg-white px-3.5 py-[9px] text-sm font-semibold leading-none";
const CAPTION =
  "absolute bottom-[18px] right-[18px] w-[min(268px,calc(100%-36px))] rounded-[14px] bg-white px-3.5 py-[11px] text-[13px] leading-[1.4] text-[#2A2A30]";

const CARD = "mx-auto w-[404px] max-w-full rounded-2xl bg-white p-3.5 shadow-[0_10px_28px_rgba(30,30,34,.14)]";

function Avatar({ t, c, ring = false }: { t: string; c: string; ring?: boolean }) {
  return (
    <span
      className={`flex size-[22px] shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-[#1E1E22] ${ring ? "ring-2 ring-white" : ""}`}
      style={{ background: c }}
    >
      {t}
    </span>
  );
}

function OpenRolesMock() {
  const rows = [
    ["Product Designer", "Design · 24 applicants", 70, "Open", "bg-[#EDE9FE] text-[#3A2A6A]"],
    ["Backend Engineer", "Engineering · 41 applicants", 90, "12 new", "bg-[#9AFDB2] text-[#14532D]"],
    ["Sales Lead", "Sales · 18 applicants", 55, "Interviewing", "bg-[#FDEBA1] text-[#5A4500]"],
  ] as const;
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold">Open roles</span>
        <span className="text-[11px] font-semibold text-[#8B5CF6]">36 active</span>
      </div>
      <div className="mt-2.5 flex gap-1.5 text-[10px] font-medium">
        <span className="rounded-full bg-[#1E1E22] px-2.5 py-1 text-white">All</span>
        {["Engineering", "Sales", "Design"].map((t) => (
          <span key={t} className="rounded-full bg-[#F1F0F4] px-2.5 py-1 text-[#55545C]">
            {t}
          </span>
        ))}
      </div>
      <div className="mt-2.5 flex flex-col">
        {rows.map(([l, m, w, b, bc]) => (
          <div key={l} className="flex items-center gap-3 border-t border-[#EFEEF2] py-2.5">
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate text-[11px] font-semibold">{l}</span>
              <span className="mt-0.5 truncate text-[9px] text-[#77767E]">{m}</span>
            </span>
            <span className="h-1 w-[34%] rounded-full bg-[#ECEAF1]">
              <span className="block h-full rounded-full bg-[#8B5CF6]" style={{ width: `${w}%` }} />
            </span>
            <span className={`whitespace-nowrap rounded-full px-2 py-1 text-[9px] font-bold leading-none ${bc}`}>{b}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PipelineMock() {
  const cols = [
    ["Applied", 128, [["AK", "#C4B5FD"], ["DM", "#FDE68A"]]],
    ["Screen", 46, [["SR", "#9AFDB2"], ["JL", "#A5E9FA"]]],
    ["Interview", 18, [["LR", "#FCA5A5"]]],
    ["Offer", 4, [["TP", "#F0ABFC"]]],
  ] as const;
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold">Product Designer pipeline</span>
        <span className="rounded-full bg-[#FFE4E4] px-2 py-1 text-[9px] font-semibold text-[#7A2626]">Stage 3 of 4</span>
      </div>
      <div className="mt-2.5 grid grid-cols-4 gap-1.5">
        {cols.map(([l, n, cards]) => (
          <div key={l} className="flex min-h-[92px] flex-col gap-1.5 rounded-lg bg-[#FAF6F5] p-1.5">
            <div className="flex items-center justify-between px-0.5 text-[9px]">
              <span className="font-semibold">{l}</span>
              <span className="text-[#77767E]">{n}</span>
            </div>
            {cards.map(([t, c]) => (
              <div
                key={t}
                className={`flex items-center gap-1.5 rounded-md bg-white p-1.5 shadow-[0_2px_6px_rgba(30,30,34,.08)] ${t === "LR" ? "ring-[1.5px] ring-[#F87171]" : ""}`}
              >
                <Avatar t={t} c={c} />
                <span className="flex flex-1 flex-col gap-1">
                  <span className="h-1 rounded-full bg-[#E4E2E9]" />
                  <span className="h-1 w-2/3 rounded-full bg-[#ECEAF1]" />
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-1.5 text-[9px] text-[#55545C]">
        <span className="size-1.5 rounded-full bg-[#22C55E]" />
        Lena Ross moved to Interview · 2m ago
      </div>
    </div>
  );
}

function CollabMock() {
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold">Candidate review · Lena Ross</span>
        <span className="flex">
          {[["AK", "#1E1E22"], ["JM", "#FDE68A"], ["SR", "#8B5CF6"]].map(([t, c], i) => (
            <span
              key={t}
              className={`flex size-[22px] items-center justify-center rounded-full text-[8px] font-bold ring-2 ring-white ${i ? "-ml-1.5" : ""} ${t === "JM" ? "text-[#1E1E22]" : "text-white"}`}
              style={{ background: c }}
            >
              {t}
            </span>
          ))}
        </span>
      </div>
      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        {[["Skills", "4.8"], ["Culture", "4.5"], ["Portfolio", "5.0"]].map(([l, v]) => (
          <div key={l} className="flex flex-col rounded-lg bg-[#FBF3FD] px-2 py-1.5">
            <span className="text-[9px] text-[#77767E]">{l}</span>
            <span className="text-[13px] font-bold">★ {v}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        <span className="flex size-[20px] items-center justify-center rounded-full bg-[#1E1E22] text-[8px] font-bold text-white">AK</span>
        <span className="rounded-lg bg-[#F1F0F4] px-2 py-1 text-[10px]">Strong portfolio. Moving to interview.</span>
      </div>
      <div className="mt-1.5 flex items-center justify-end gap-1.5">
        <span className="rounded-lg bg-[#1E1E22] px-2 py-1 text-[10px] text-white">Scheduled for Thursday, 10:00</span>
        <span className="flex size-[20px] items-center justify-center rounded-full bg-[#8B5CF6] text-[8px] font-bold text-white">SR</span>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[9px] font-semibold">
        <span className="flex size-3.5 items-center justify-center rounded-full bg-[#9AFDB2] text-[8px] text-[#14532D]">✓</span>
        3 of 3 reviews submitted
      </div>
    </div>
  );
}

function InsightsMock() {
  const pts = [56, 46, 50, 36, 42, 26, 32, 18, 24, 10];
  const line = pts.map((y, i) => `${(i / (pts.length - 1)) * 300},${y}`).join(" ");
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold">Recruitment performance</span>
        <span className="rounded-full bg-[#DDF6FB] px-2 py-1 text-[9px] font-semibold text-[#0E5566]">Last 30 days</span>
      </div>
      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        {[["Time to hire", "21d", "↓ 4d"], ["Offer rate", "68%", "↑ 9%"], ["Hires", "42", "↑ 18%"]].map(([l, v, d]) => (
          <div key={l} className="flex flex-col rounded-lg bg-[#EFFAFD] px-2 py-1.5">
            <span className="text-[9px] text-[#55545C]">{l}</span>
            <span className="text-[14px] font-bold">
              {v} <span className="text-[8px] font-semibold text-[#16A34A]">{d}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-3">
        <svg viewBox="0 0 300 66" preserveAspectRatio="none" className="h-[66px] flex-1 rounded-lg border border-[#ECEAF1]">
          <polygon points={`0,66 ${line} 300,66`} fill="#E9E3FD" />
          <polyline points={line} fill="none" stroke="#8B5CF6" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="flex flex-col items-center gap-1">
          <div
            className="flex size-[52px] items-center justify-center rounded-full"
            style={{ background: "conic-gradient(#8B5CF6 0 68%, #E9E3FD 68% 100%)" }}
          >
            <span className="flex size-[38px] items-center justify-center rounded-full bg-white text-[11px] font-bold">68%</span>
          </div>
          <span className="text-[8px] text-[#77767E]">Offers accepted</span>
        </div>
      </div>
    </div>
  );
}

const TILES = [
  {
    label: "Multiple Open Roles",
    bg: "bg-[#A78BFA]",
    mock: <OpenRolesMock />,
    caption: "Keep job openings organized in one workspace.",
  },
  {
    label: "Structured Pipelines",
    bg: "bg-[#FF9C9C]",
    mock: <PipelineMock />,
    caption: "Track candidates through consistent hiring stages.",
  },
  {
    label: "Team Collaboration",
    bg: "bg-[#E8A0F5]",
    mock: <CollabMock />,
    caption: "Keep hiring activity visible to the people involved.",
  },
  {
    label: "Performance Insights",
    bg: "bg-[#9BE6F6]",
    mock: <InsightsMock />,
    caption: "Review pipeline activity and recruitment metrics.",
  },
];

/* ---------- Step mockups ---------- */
function StepMock({ n }: { n: number }) {
  if (n === 0) {
    return (
      <div className="rounded-[14px] bg-[#FFD3BE] p-3.5">
        <div className={`${MONO} mb-2.5 flex justify-between text-[10px] tracking-[0.06em] text-[#3A2A22]`}>
          <span>Q1 HEADCOUNT</span>
          <span>12</span>
        </div>
        <div className="flex flex-col gap-2.5">
          {[
            ["Eng", 80],
            ["Sales", 55],
            ["Ops", 30],
          ].map(([l, w]) => (
            <div key={l} className="flex items-center gap-3 text-[11px] text-[#3A2A22]">
              <span className="w-9">{l}</span>
              <span className="h-[7px] flex-1 rounded-full bg-[#E6BBA6]">
                <span className="block h-full rounded-full bg-[#1E1E22]" style={{ width: `${w}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (n === 1) {
    return (
      <div className="rounded-[14px] bg-[#D9D7FB] p-3.5">
        <div className="flex items-start justify-between gap-2 rounded-[10px] bg-white px-2.5 py-2.5">
          <span className="flex flex-col gap-1 leading-tight">
            <span className="text-[12px] font-semibold">Product Designer</span>
            <span className="text-[10px] text-[#6B6A72]">24 applicants · Remote</span>
          </span>
          <span className="rounded-full bg-[#A78BFA] px-2 py-1 text-[10px] font-semibold leading-none text-[#1E1E22]">
            Open
          </span>
        </div>
        <span className="mt-2.5 block px-1 text-[11px] font-semibold text-[#1E1E22]">+ 5 more roles</span>
      </div>
    );
  }
  if (n === 2) {
    return (
      <div className="rounded-[14px] bg-[#CDFFD9] p-3.5">
        <div className="mb-2 flex">
          {[
            ["AK", "bg-[#1E1E22] text-[#9CFCB4]"],
            ["JM", "bg-white text-[#1E1E22]"],
            ["SR", "bg-[#8B5CF6] text-white"],
          ].map(([t, c], i) => (
            <span
              key={t}
              className={`flex size-[32px] items-center justify-center rounded-full border-2 border-[#9CFCB4] text-[10px] font-bold ${c} ${i > 0 ? "-ml-2" : ""}`}
            >
              {t}
            </span>
          ))}
        </div>
        <span className="text-[11px] font-semibold text-[#1E1E22]">✓ 3 of 3 reviews done</span>
      </div>
    );
  }
  const bars = [32, 45, 38, 60, 100];
  return (
    <div className="rounded-[14px] bg-[#FFF5CF] p-3.5">
      <div className={`${MONO} mb-2.5 flex justify-between text-[10px] tracking-[0.06em] text-[#3A3320]`}>
        <span>HIRES / MONTH</span>
        <span>↑ 18%</span>
      </div>
      <div className="flex h-14 items-end gap-2">
        {bars.map((h, i) => (
          <div
            key={i}
            className={`flex-1 rounded ${i === bars.length - 1 ? "bg-[#1E1E22]" : "bg-[#D6CDAC]"}`}
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}

const STEPS = [
  { title: "Plan Hiring Needs", bg: "bg-[#FF9466]", ink: "text-[#FF9466]" },
  { title: "Manage Multiple Roles", bg: "bg-[#A3A3F7]", ink: "text-[#A3A3F7]" },
  { title: "Coordinate Candidate Reviews", bg: "bg-[#9CFCB4]", ink: "text-[#9CFCB4]" },
  { title: "Review Hiring Activity", bg: "bg-[#FEEDA0]", ink: "text-[#FEEDA0]" },
];

export function EnterpriseHiringPage() {
  return (
    <div className="min-h-screen bg-[#F6F5F8] text-[#1E1E22] antialiased">
      <LandingNavbar />
      <div className="px-6 sm:px-10 lg:px-14">
        <main className="laptop-fit mx-auto flex w-full max-w-[1428px] flex-col gap-6 pb-12 pt-12">
          {/* Hero */}
          <section className="grid items-center gap-10 py-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="flex flex-col items-start gap-6">
              <div className="flex flex-wrap items-center gap-4">
                <Link href="/" className="text-sm font-medium text-[#8B5CF6]">
                  ← All Solutions
                </Link>
                <span className={`${MONO} rounded-full bg-[#1E1E22] px-3 py-1.5 text-[10px] font-bold tracking-[0.08em] text-white`}>
                  SOLUTIONS / 04
                </span>
              </div>
              <h1 className="text-[clamp(44px,5.4vw,72px)] font-semibold leading-[1.02] tracking-[-0.035em] [text-wrap:balance]">
                Bring more structure to <span className="text-[#8B5CF6]">enterprise hiring</span>
              </h1>
              <p className="max-w-[420px] text-base leading-normal text-[#5E5D66]">
                One centralized platform for every job opening and candidate pipeline.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#enterprise"
                  className="rounded-full bg-[#8B5CF6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6D3FE0]"
                >
                  Explore Solution ↓
                </a>
                <Link
                  href="/book-a-demo"
                  className="rounded-full border border-[#1E1E22] px-5 py-3 text-sm font-semibold transition hover:bg-[#1E1E22] hover:text-white"
                >
                  Book a Demo
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-[28px] bg-[#8B5CF6] p-[clamp(20px,2.5vw,32px)] text-white">
              <div className="flex items-start justify-between gap-4">
                <div className="text-[22px] font-semibold leading-[1.1] tracking-[-0.02em]">
                  Enterprise Hiring,
                  <br />
                  made simpler.
                </div>
                <Link
                  href="/book-a-demo"
                  className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#1E1E22]"
                >
                  Get Started →
                </Link>
              </div>
              <HeroDashboard />
            </div>
          </section>

          {/* Challenge */}
          <section className="grid items-center gap-10 rounded-[26px] border border-[#ECEAF0] bg-white p-[clamp(24px,3.6vw,44px)] lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="flex flex-col">
              <span className={`${MONO} text-[11px] tracking-[0.1em] text-[#8B5CF6]`}>● THE CHALLENGE</span>
              <h2 className="mt-4 max-w-[420px] text-[clamp(32px,3.4vw,46px)] font-semibold leading-[1.02] tracking-[-0.045em]">
                Hiring shouldn&apos;t feel <span className="text-[#8B5CF6]">complicated.</span>
              </h2>
              <p className="mt-5 max-w-[420px] text-[15px] leading-normal text-[#6B6A72]">
                Larger organizations need consistent recruitment visibility and organized processes across
                multiple hiring activities.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-[repeat(2,minmax(0,273px))]">
              {CHALLENGES.map((c, i) => (
                <div
                  key={c}
                  className="flex min-h-[104px] flex-col justify-between gap-4 rounded-2xl bg-[#F1EDFF] px-5 pb-5 pt-[18px]"
                >
                  <span className={`${MONO} text-xs text-[#8B5CF6]`}>0{i + 1}</span>
                  <span className="text-base font-medium tracking-[-0.01em]">{c}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Capabilities */}
          <section id="enterprise" className="flex scroll-mt-28 flex-col gap-8 pt-[clamp(32px,5vw,64px)]">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <h2 className="max-w-[860px] text-[clamp(30px,3.4vw,44px)] font-semibold leading-[1.1] tracking-[-0.035em]">
                More visibility across <span className="text-[#8B5CF6]">complex recruitment.</span>
              </h2>
              <div className="flex max-w-[380px] flex-col items-start gap-3">
                <span className={`${MONO} rounded-full bg-[#1E1E22] px-3 py-1.5 text-[9px] font-bold tracking-[0.1em] text-white`}>
                  ENTERPRISE HIRING
                </span>
                <p className="text-sm leading-normal text-[#6B6A72]">
                  Support structured hiring by keeping role activity, candidate progress and recruitment
                  performance easier to review.
                </p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {TILES.map((t) => (
                <div
                  key={t.label}
                  className={`relative flex h-[380px] flex-col rounded-[28px] p-[18px] ${t.bg}`}
                >
                  <span className={PILL}>{t.label}</span>
                  <div className="flex flex-1 items-start justify-center pt-6">
                    <div className="w-full">{t.mock}</div>
                  </div>
                  <div className={CAPTION}>{t.caption}</div>
                </div>
              ))}
            </div>
          </section>

          {/* How it works */}
          <section className="flex flex-col gap-12 rounded-[28px] bg-[#1E1E22] px-[clamp(24px,3.5vw,44px)] pb-[clamp(24px,4vw,56px)] pt-[clamp(32px,4.5vw,56px)] text-white">
            <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
              <div className="flex flex-col items-start gap-6">
                <span className={`${MONO} rounded-full bg-[#8B5CF6] px-3 py-[7px] text-[10px] font-bold tracking-[0.1em] text-white`}>
                  HOW IT WORKS FOR ENTERPRISE HIRING
                </span>
                <h2 className="max-w-[600px] text-[clamp(38px,4.7vw,64px)] font-semibold leading-[1.02] tracking-[-0.055em]">
                  Bring consistency to <span className="text-[#A78BFA]">every hiring activity.</span>
                </h2>
              </div>
              <p className="max-w-[360px] text-[15px] leading-[1.65] text-[#B9B8C0] lg:mb-10">
                Keep multiple openings, candidate pipelines and team coordination visible through a
                centralized recruitment process.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <div
                  key={s.title}
                  className={`flex min-h-[300px] flex-col gap-6 rounded-[22px] p-[22px] text-[#1E1E22] lg:aspect-[4/5] ${s.bg}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`${MONO} rounded-full bg-[#1E1E22] px-2.5 py-1.5 text-[11px] font-bold tracking-[0.08em] text-white`}>
                      STEP 0{i + 1}
                    </span>
                    <span className={`flex size-[34px] items-center justify-center rounded-full bg-[#1E1E22] text-lg leading-none ${s.ink}`}>
                      {i === 3 ? "✓" : "→"}
                    </span>
                  </div>
                  <StepMock n={i} />
                  <span className="mt-auto max-w-[230px] text-2xl font-semibold leading-[1.1] tracking-[-0.03em]">
                    {s.title}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* What you get */}
          <section className="grid items-center gap-8 py-[clamp(24px,4vw,48px)] lg:grid-cols-[1fr_2fr]">
            <div className="flex flex-col items-start gap-4">
              <span className={`${MONO} rounded-full bg-[#1E1E22] px-3 py-1.5 text-[9px] font-bold tracking-[0.1em] text-white`}>
                WHAT YOU GET
              </span>
              <h2 className="text-[clamp(28px,3vw,38px)] font-medium leading-[1.1] tracking-[-0.025em]">
                Tools to support your hiring needs.
              </h2>
              <p className="max-w-[300px] text-xs leading-normal text-[#6B6A72]">
                Explore the CUS Recruit capabilities that support this solution.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {TOOLS.map((t, i) => (
                <div key={t.title} className={`flex min-h-[210px] flex-col justify-between gap-6 rounded-2xl p-5 ${t.card}`}>
                  <span className={`${MONO} text-[9px] ${t.num}`}>0{i + 1}</span>
                  <div className="flex flex-col gap-2">
                    <span className="text-[17px] font-semibold leading-[1.15]">{t.title}</span>
                    <p className={`text-[11px] leading-normal ${t.body}`}>{t.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="flex flex-wrap items-center justify-between gap-8 rounded-[28px] bg-[#8B5CF6] p-[clamp(28px,4vw,56px)] text-white">
            <div className="flex max-w-[620px] flex-col gap-3">
              <span className={`${MONO} text-[9px] tracking-[0.1em]`}>CUS RECRUIT DASHBOARD</span>
              <h2 className="text-[clamp(28px,3.4vw,44px)] font-semibold leading-[1.08] tracking-[-0.03em]">
                See your hiring activity in one place.
              </h2>
              <p className="text-xs leading-normal opacity-90">
                Explore the CUS Recruit dashboard to see how jobs, candidates and team activity come together.
              </p>
            </div>
            <Link
              href="/book-a-demo"
              className="rounded-xl bg-[#1E1E22] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-black"
            >
              Explore CUS Recruit →
            </Link>
          </section>

          <div className="flex justify-between gap-3">
            <Link
              href="/solutions/startup"
              className="rounded-lg border border-[#ECEAF0] bg-white px-4 py-2.5 text-xs font-semibold transition hover:border-[#8B5CF6]"
            >
              ← Previous
            </Link>
            <Link
              href="/solutions/talent-acquisition"
              className="rounded-lg border border-[#ECEAF0] bg-white px-4 py-2.5 text-xs font-semibold transition hover:border-[#8B5CF6]"
            >
              Next Solution →
            </Link>
          </div>
        </main>
      </div>
      <LandingFooter />
    </div>
  );
}
