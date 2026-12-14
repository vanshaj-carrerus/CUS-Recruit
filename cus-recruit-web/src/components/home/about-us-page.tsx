"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { jakarta, jetbrains, MONO } from "@/components/home/landing/product-ui";

/* ---------- small shared bits ---------- */

function Tag({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={`${MONO} self-start whitespace-nowrap rounded-full px-2.5 py-[5px] text-[10px] font-bold tracking-[0.1em] ${
        dark ? "bg-[#1c1b22] text-white" : "border border-[#d9ccfd] bg-white text-[#8b5cf6]"
      }`}
    >
      {children}
    </span>
  );
}

function Chip({ children, bg, fg = "#16141c" }: { children: React.ReactNode; bg: string; fg?: string }) {
  return (
    <span
      className={`${MONO} shrink-0 whitespace-nowrap rounded-full px-1.5 py-[3px] text-[8px] font-medium`}
      style={{ background: bg, color: fg }}
    >
      {children}
    </span>
  );
}

function Bar({ w, c, h = 5 }: { w: string; c: string; h?: number }) {
  return <span className="block rounded-[3px]" style={{ width: w, height: h, background: c }} />;
}

function Dots({ on, total = 5, c = "#8b5cf6", off = "#3a3742" }: { on: number; total?: number; c?: string; off?: string }) {
  return (
    <span className="flex gap-1">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="h-2 w-2 rounded-full" style={{ background: i < on ? c : off }} />
      ))}
    </span>
  );
}

/* ---------- data ---------- */

const CAPS = [
  {
    title: "Simplify Recruitment",
    desc: "Bring essential hiring activities into one centralized platform.",
    color: "#c9b8fd",
  },
  {
    title: "Improve Visibility",
    desc: "Keep track of candidates, applications, and recruitment progress.",
    color: "#ff9a9a",
  },
  {
    title: "Support Better Decisions",
    desc: "Use recruitment insights to understand hiring performance.",
    color: "#9df5b0",
  },
];

const MODS = [
  {
    title: "Hiring Dashboard",
    desc: "Get an overview of jobs, applications, interviews, and recruitment activities.",
  },
  {
    title: "Candidate Management",
    desc: "Manage candidate profiles and track progress across hiring stages.",
  },
  { title: "Job Management", desc: "Create, publish, and manage job openings." },
  {
    title: "Recruitment Analytics",
    desc: "Understand application trends, pipeline distribution, and recruitment performance.",
  },
];

const pad = (i: number) => String(i + 1).padStart(2, "0");

/* ---------- capability previews (big panel) ---------- */

const BOARD = [
  {
    stage: "APPLIED",
    count: 24,
    people: [
      ["MR", "Maya Reyes", "Frontend Eng.", "#ffa06b"],
      ["JO", "James Okafor", "Product Designer", "#fff0a0"],
      ["LC", "Lena Cho", "Data Analyst", "#9df5b0"],
    ],
  },
  {
    stage: "SCREEN",
    count: 9,
    people: [
      ["AN", "Arjun Nair", "Backend Eng.", "#ff9a9a"],
      ["SK", "Sofia Klein", "QA Lead", "#ab9af2"],
    ],
  },
  { stage: "OFFER", count: 2, people: [["DW", "Daniel Wu", "Eng. Manager", "#9df5b0"]] },
];

function CapPreview({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="absolute inset-4 flex items-start gap-2">
        {BOARD.map((col) => (
          <div key={col.stage} className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-xl bg-white/50 p-2">
            <span className={`${MONO} flex justify-between text-[9px] font-medium tracking-[0.05em]`}>
              <span>{col.stage}</span>
              <span>{col.count}</span>
            </span>
            {col.people.map(([ini, name, role, c]) => (
              <span key={name} className="flex items-center gap-2 rounded-lg bg-white p-2">
                <span
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[8px] font-semibold"
                  style={{ background: c }}
                >
                  {ini}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[11px] font-semibold">{name}</span>
                  <span className="truncate text-[10px] text-[#5e5c68]">{role}</span>
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="absolute inset-4 flex flex-col gap-3 rounded-xl bg-white p-5">
        <span className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#ff9a9a] text-lg font-semibold">
            MR
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[16px] font-semibold">Maya Reyes</span>
            <span className="text-[12px] text-[#5e5c68]">Senior Frontend Engineer · Lisbon</span>
          </span>
          <Chip bg="#ab9af2">INTERVIEW</Chip>
        </span>
        <span className="flex flex-wrap gap-1.5">
          <Chip bg="#ff9a9a">RÉSUMÉ</Chip>
          <Chip bg="#ffe3e3">NOTES</Chip>
          <Chip bg="#ffe3e3">HISTORY</Chip>
        </span>
        <span className="flex flex-col gap-2 border-t border-[#ecebf0] pt-3 text-[12px] text-[#5e5c68]">
          {[
            ["Applied", "Oct 14, 2026"],
            ["Source", "Referral"],
            ["Owner", "Priya S."],
          ].map(([k, v]) => (
            <span key={k} className="flex justify-between gap-2">
              <span>{k}</span>
              <span className="font-medium text-[#1c1b22]">{v}</span>
            </span>
          ))}
        </span>
      </div>
    );
  }
  return (
    <div className="absolute inset-4 flex flex-col gap-3 rounded-xl bg-white p-5">
      <span className="flex items-center justify-between gap-2">
        <span className="flex flex-col">
          <span className="text-[14px] font-semibold">Technical interview</span>
          <span className="text-[11px] text-[#5e5c68]">Arjun Nair · 3 interviewers</span>
        </span>
        <Chip bg="#9df5b0">4.2 / 5</Chip>
      </span>
      {[
        ["Problem solving", 4.5],
        ["System design", 4.0],
        ["Communication", 3.8],
        ["Team fit", 4.4],
      ].map(([k, v]) => (
        <span key={k} className="flex flex-col gap-1">
          <span className="flex justify-between text-[11px] font-medium">
            <span>{k}</span>
            <span>{(v as number).toFixed(1)}</span>
          </span>
          <span className="block h-1.5 overflow-hidden rounded bg-[#d8f9df]">
            <span className="block h-full bg-[#1c1b22]" style={{ width: `${((v as number) / 5) * 100}%` }} />
          </span>
        </span>
      ))}
    </div>
  );
}

/* ---------- module previews (dark tiles) ---------- */

function ModPreview({ index }: { index: number }) {
  const frame =
    "flex h-[150px] w-full overflow-hidden rounded-[10px] border border-white/10 bg-[#16141c] p-2.5";
  if (index === 0) {
    const cols: [string, string[]][] = [
      ["APP", ["#ffa06b", "#ab9af2", "#9df5b0", "#fff0a0"]],
      ["SCR", ["#ab9af2", "#ff9a9a", "#9df5b0"]],
      ["INT", ["#fff0a0", "#ffa06b"]],
      ["OFR", ["#9df5b0"]],
    ];
    return (
      <span className={`${frame} gap-1.5`}>
        {cols.map(([k, cs]) => (
          <span key={k} className="flex min-w-0 flex-1 flex-col gap-1">
            <span className={`${MONO} flex justify-between text-[7px] text-[#b7b3c2]`}>
              <span>{k}</span>
              <span className="text-white">{cs.length}</span>
            </span>
            {cs.map((c, i) => (
              <span key={i} className="flex items-center gap-1 rounded-[5px] bg-[#26232d] p-1.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c }} />
                <Bar w="60%" c="#3a3742" h={3} />
              </span>
            ))}
          </span>
        ))}
      </span>
    );
  }
  if (index === 1) {
    return (
      <span className={`${frame} flex-col gap-2.5`}>
        <span className="flex items-center gap-2">
          <span className="h-7 w-7 shrink-0 rounded-full bg-[#ff9a9a]" />
          <span className="flex flex-1 flex-col gap-1">
            <Bar w="70%" c="#fff" />
            <Bar w="45%" c="#55525e" h={3} />
          </span>
          <Chip bg="#ab9af2">INTERVIEW</Chip>
        </span>
        <span className="flex gap-1">
          {["RÉSUMÉ", "NOTES", "HISTORY"].map((t) => (
            <Chip key={t} bg="#26232d" fg="#e4e0ee">
              {t}
            </Chip>
          ))}
        </span>
        <span className="flex flex-col gap-1.5 rounded-md bg-[#26232d] p-2">
          <Bar w="90%" c="#3a3742" h={4} />
          <Bar w="75%" c="#3a3742" h={4} />
          <Bar w="55%" c="#3a3742" h={4} />
        </span>
      </span>
    );
  }
  if (index === 2) {
    return (
      <span className={`${frame} flex-col gap-1.5`}>
        <span className="flex items-center justify-between">
          <span className={`${MONO} text-[7px] text-[#b7b3c2]`}>SCORECARD</span>
          <Chip bg="#9df5b0">4.2 / 5</Chip>
        </span>
        {(
          [
            ["40%", 4, "#9df5b0"],
            ["55%", 5, "#9df5b0"],
            ["35%", 3, "#fff0a0"],
            ["48%", 4, "#9df5b0"],
          ] as const
        ).map(([w, on, c], i) => (
          <span key={i} className="flex items-center justify-between gap-2 rounded-[5px] bg-[#26232d] px-2 py-1.5">
            <Bar w={w} c="#55525e" h={4} />
            <Dots on={on} c={c} />
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className={`${frame} flex-col gap-2`}>
      <span className="flex flex-col gap-1.5 rounded-[7px] bg-white p-2.5">
        <span className={`${MONO} text-[7px] text-[#16141c]`}>OFFER LETTER</span>
        <Bar w="85%" c="#ecebf0" h={4} />
        <Bar w="65%" c="#ecebf0" h={4} />
        <span className="flex items-center justify-between">
          <Bar w="35%" c="#16141c" />
          <Chip bg="#fff0a0">SENT</Chip>
        </span>
      </span>
      <span className="flex items-center gap-1">
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#9df5b0]" />
        <span className="h-0.5 flex-1 bg-[#9df5b0]" />
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#9df5b0]" />
        <span className="h-0.5 flex-1 bg-[#3a3742]" />
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#3a3742]" />
      </span>
      <span className={`${MONO} flex justify-between text-[7px] text-[#b7b3c2]`}>
        <span>DRAFT</span>
        <span>SENT</span>
        <span>ACCEPTED</span>
      </span>
    </span>
  );
}

/* ---------- workflow step illustrations ---------- */

function StepArt({ index }: { index: number }) {
  if (index === 0) {
    return (
      <span className="flex w-full flex-col gap-1.5">
        <span className="flex items-center justify-between">
          <span className={`${MONO} text-[8px] tracking-[0.06em]`}>JOB OPENINGS</span>
          <span className="grid h-4 w-4 place-items-center rounded-full bg-[#16141c] text-[11px] text-white">+</span>
        </span>
        {(
          [
            ["70%", "LIVE", "#9df5b0"],
            ["55%", "LIVE", "#9df5b0"],
            ["62%", "DRAFT", "#ffe7d9"],
          ] as const
        ).map(([w, s, c], i) => (
          <span key={i} className="flex items-center gap-2 rounded-md bg-white p-2">
            <span className="h-4 w-4 shrink-0 rounded bg-[#ffd2b8]" />
            <span className="flex flex-1 flex-col gap-1">
              <Bar w={w} c="#16141c" h={4} />
              <Bar w="45%" c="#ffe7d9" h={3} />
            </span>
            <Chip bg={c}>{s}</Chip>
          </span>
        ))}
      </span>
    );
  }
  if (index === 1) {
    return (
      <span className="relative flex w-full justify-center">
        <span className="absolute -top-2 left-[8%] right-[8%] h-10 rounded-lg bg-white/55" />
        <span className="relative flex w-full flex-col gap-2 rounded-lg bg-white p-2.5 shadow-[0_6px_16px_rgba(22,20,28,0.1)]">
          <span className="flex items-center gap-2">
            <span className="h-6 w-6 shrink-0 rounded-full bg-[#ab9af2]" />
            <span className="flex flex-1 flex-col gap-1">
              <Bar w="65%" c="#16141c" h={4} />
              <Bar w="40%" c="#e4defb" h={3} />
            </span>
          </span>
          <span className="flex gap-1">
            <Chip bg="#e4defb">RÉSUMÉ</Chip>
            <Chip bg="#ab9af2">APPLIED</Chip>
          </span>
          <Bar w="100%" c="#efebfd" h={3} />
          <Bar w="75%" c="#efebfd" h={3} />
        </span>
      </span>
    );
  }
  if (index === 2) {
    const steps = [
      ["Applied", true],
      ["Screening", true],
      ["Interview", false, true],
      ["Offer", false],
    ] as const;
    return (
      <span className="flex w-full flex-col gap-2 rounded-lg bg-white p-2.5 shadow-[0_6px_16px_rgba(22,20,28,0.1)]">
        <span className={`${MONO} text-[8px] tracking-[0.06em]`}>APPLICATION STAGE</span>
        {steps.map(([label, done, now]) => (
          <span key={label} className="flex items-center gap-2">
            <span
              className={`grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border-2 text-[8px] text-white ${
                done ? "border-[#16141c] bg-[#16141c]" : "border-[#cfeed6] bg-white"
              }`}
            >
              {done ? "✓" : ""}
            </span>
            <span className={`flex-1 text-[11px] ${now ? "font-semibold" : done ? "font-medium" : "text-[#7a8a7e]"}`}>
              {label}
            </span>
            {now && <Chip bg="#9df5b0">NOW</Chip>}
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className="flex w-full flex-col gap-2 rounded-lg bg-white p-2.5 shadow-[0_6px_16px_rgba(22,20,28,0.1)]">
      <span className="flex items-start justify-between gap-2">
        <span className="flex flex-col gap-0.5">
          <span className={`${MONO} text-[8px] tracking-[0.06em] text-[#5e5c68]`}>APPLICATIONS</span>
          <span className="text-[18px] font-bold leading-none tracking-[-0.03em]">1,284</span>
        </span>
        <Chip bg="#16141c" fg="#fff">
          ↑ 24%
        </Chip>
      </span>
      <span className="flex h-[76px] items-end gap-1">
        {[30, 44, 38, 56, 50, 72].map((h, i, a) => (
          <span
            key={i}
            className="flex-1 rounded-t-[3px]"
            style={{ height: h, background: i === a.length - 1 ? "#16141c" : "#fff3b8" }}
          />
        ))}
      </span>
    </span>
  );
}

const STEPS = [
  { bg: "#ffa06b", text: "Manage Jobs: Create, publish, and organize job openings." },
  { bg: "#ab9af2", text: "Manage Candidates: Organize candidate profiles and applications." },
  { bg: "#9df5b0", text: "Track Recruitment: Monitor application stages and hiring activities." },
  { bg: "#fff0a0", text: "Measure Performance: Explore recruitment trends and hiring insights." },
];

/* ---------- page ---------- */

export function AboutUsPage() {
  const [cap, setCap] = useState(1);
  const [mod, setMod] = useState(0);

  return (
    <div
      className={`${jakarta.variable} ${jetbrains.variable} min-h-screen overflow-x-clip bg-white font-[family-name:var(--font-jakarta)] text-[#1c1b22] antialiased`}
    >
      <LandingNavbar />

      <main>
      <div className="mx-auto flex w-full max-w-[1540px] flex-col px-6 pb-12 sm:px-10 lg:px-14">
        {/* Hero */}
        <section className="relative flex flex-col items-center gap-6 pb-24 pt-14 text-center sm:pt-20">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[-310px] h-[1220px] w-[1220px] -translate-x-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(circle,transparent 379px,#ecebf0 379px 380px,transparent 380px 489px,#ecebf0 489px 490px,transparent 490px 609px,#ecebf0 609px 610px,transparent 610px)",
            }}
          />
          <div className="relative flex flex-col items-center gap-6">
            <span
              className={`${MONO} whitespace-nowrap rounded-full bg-[#8b5cf6] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-white`}
            >
              CUS Recruit / About Us →
            </span>
            <h1 className="max-w-[880px] text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[1.03] tracking-[-0.045em] [text-wrap:balance]">
              Hiring made simpler. <span className="text-[#8b5cf6]">Building better teams.</span>
            </h1>
            <p className="max-w-[600px] text-[16px] leading-[1.65] text-[#5e5c68] [text-wrap:pretty]">
              CUS Recruit brings jobs, candidates, applications, and recruitment activities together in one
              connected platform. We help hiring teams stay organized, manage their recruitment workflows,
              and make better hiring decisions.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5">
              <a
                href="#who-we-are"
                className="whitespace-nowrap rounded-full bg-[#1c1b22] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_0_4px_#fff,0_0_0_5px_#1c1b22] transition hover:bg-[#2c2a33]"
              >
                Discover CUS Recruit ↓
              </a>
              <Link href="/product" className="whitespace-nowrap text-sm font-medium text-[#1c1b22] hover:text-[#8b5cf6]">
                All products
              </Link>
            </div>
          </div>

          <div className="relative mt-6 flex w-full flex-wrap gap-4 text-left">
            <div className="relative min-h-[440px] flex-[1_1_300px] overflow-hidden rounded-3xl bg-[#ece6fe]">
              <Image src="/about/candidate.webp" alt="Candidate" fill className="object-cover" sizes="(min-width:1024px) 33vw, 100vw" priority />
              <span className="absolute right-4 top-4 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[11px] font-medium">
                Jobs · Candidates · Insights
              </span>
              <div className="absolute bottom-4 left-4 flex flex-col gap-1 rounded-xl bg-[#9df5b0] px-3.5 py-3">
                <span className={`${MONO} text-[9px] tracking-[0.1em]`}>CUS RECRUIT</span>
                <span className="text-[17px] font-semibold">By CUS Tech</span>
              </div>
            </div>
            <div className="relative min-h-[440px] flex-[2_1_520px] overflow-hidden rounded-3xl bg-[#c9b8fd]">
              <Image src="/about/team.webp" alt="Hiring team" fill className="object-cover" sizes="(min-width:1024px) 66vw, 100vw" priority />
              <p className="absolute right-7 top-7 max-w-[260px] text-[14px] font-medium leading-[1.5] text-[#1c1b22]">
                One connected platform for jobs, candidates, applications and recruitment activities.
              </p>
              <div className="absolute bottom-4 right-4 flex w-[280px] max-w-[calc(100%-32px)] flex-col gap-2.5 rounded-2xl bg-[#1c1b22] p-4 text-white">
                <span className="text-[14px] font-semibold">Recruitment management platform</span>
                <div className="flex justify-between gap-2 border-t border-[#3a3742] pt-2 text-[11px] text-[#b7b3c2]">
                  <span className="whitespace-nowrap">
                    <span className="text-[#9df5b0]">•</span> Live
                  </span>
                  <span>Organized hiring workflows</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Who we are — full-bleed lavender band */}
      <section id="who-we-are" className="scroll-mt-24 bg-[#f6f3ff] px-6 py-24 sm:px-10 lg:px-14 [border-radius:50%/72px]">
        <div className="mx-auto flex max-w-[1428px] flex-col gap-10">
          <div className="grid items-end gap-8 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <Tag>• 01 / WHO WE ARE</Tag>
              <h2 className="text-[clamp(2.25rem,4.4vw,3.5rem)] font-bold leading-none tracking-[-0.04em]">
                Recruitment management, <span className="text-[#8b5cf6]">reimagined.</span>
              </h2>
            </div>
            <div className="flex flex-col items-start gap-4">
              <p className="text-[15px] leading-[1.7] text-[#5e5c68] [text-wrap:pretty]">
                CUS Recruit is a recruitment management platform by CUS Tech, designed to simplify the way
                organizations manage their hiring processes. From managing job openings and candidate profiles
                to tracking applications and monitoring recruitment performance, CUS Recruit provides hiring
                teams with a centralized workspace to manage their recruitment activities.
              </p>
              <Link
                href="/product"
                className="whitespace-nowrap rounded-full bg-[#8b5cf6] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#7a48ee]"
              >
                Discover more →
              </Link>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {/* 01 */}
            <div className="flex flex-col gap-6 overflow-hidden rounded-2xl bg-[#d9ccfd] pl-6 pt-6">
              <div className={`${MONO} flex justify-between pr-6 text-[10px] text-[#8b5cf6]`}>
                <span>01</span>
                <span className="text-[#1c1b22]">↗</span>
              </div>
              <span className="pr-6 text-[19px] leading-[1.3] tracking-[-0.01em]">
                Organized Hiring: Keep jobs, applications, and candidates structured in one place.
              </span>
              <div className="flex h-[180px] gap-2 overflow-hidden rounded-tl-xl bg-white p-3.5">
                {(
                  [
                    ["APPLIED", 3, "#d9ccfd"],
                    ["SCREEN", 2, "#ab9af2"],
                    ["INTERVIEW", 1, "#8b5cf6"],
                  ] as const
                ).map(([s, n, c]) => (
                  <div key={s} className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className={`${MONO} whitespace-nowrap text-[8px] tracking-[0.06em] text-[#7c66c9]`}>{s}</span>
                    {Array.from({ length: n }, (_, i) => (
                      <span key={i} className="flex items-center gap-1.5 rounded-md border border-[#ece6fe] bg-[#f6f3ff] p-1.5">
                        <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: c }} />
                        <span className="flex flex-1 flex-col gap-1">
                          <Bar w="80%" c="#d9ccfd" />
                          <Bar w="50%" c="#d9ccfd" h={4} />
                        </span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            {/* 02 */}
            <div className="flex flex-col gap-6 overflow-hidden rounded-2xl bg-[#1c1b22] pl-6 pt-6 text-white">
              <div className={`${MONO} flex justify-between pr-6 text-[10px] text-[#a78bfa]`}>
                <span>02</span>
                <span className="text-white">↗</span>
              </div>
              <span className="pr-6 text-[19px] leading-[1.3] tracking-[-0.01em]">
                Connected Workflows: Manage recruitment activities across different hiring stages.
              </span>
              <div className="flex h-[180px] flex-col gap-3 overflow-hidden rounded-tl-xl bg-[#26232d] p-3.5">
                <span className="flex items-center gap-2">
                  <span className="h-[18px] w-[18px] shrink-0 rounded-full bg-[#8b5cf6]" />
                  <span className="flex flex-1 flex-col gap-1">
                    <Bar w="45%" c="#55525e" />
                    <Bar w="30%" c="#3a3742" h={4} />
                  </span>
                  <Chip bg="#9df5b0">HIRE</Chip>
                </span>
                {(
                  [
                    ["40%", 4],
                    ["55%", 5],
                    ["35%", 3],
                    ["48%", 4],
                  ] as const
                ).map(([w, on], i) => (
                  <span key={i} className="flex items-center justify-between gap-2.5">
                    <Bar w={w} c="#3a3742" />
                    <Dots on={on} />
                  </span>
                ))}
              </div>
            </div>
            {/* 03 */}
            <div className="flex flex-col gap-6 overflow-hidden rounded-2xl bg-[#d9ccfd] pl-6 pt-6">
              <div className={`${MONO} flex justify-between pr-6 text-[10px] text-[#8b5cf6]`}>
                <span>03</span>
                <span className="text-[#1c1b22]">↗</span>
              </div>
              <span className="pr-6 text-[19px] leading-[1.3] tracking-[-0.01em]">
                Clear Insights: Understand recruitment activity and hiring performance.
              </span>
              <div className="flex h-[180px] flex-col gap-2 overflow-hidden rounded-tl-xl bg-white p-3.5">
                {(
                  [
                    ["#ff9a9a", "7D IN STAGE", "#ff9a9a", "#16141c"],
                    ["#fff0a0", "4D", "#fff0a0", "#16141c"],
                    ["#d9ccfd", "2D", "#ece6fe", "#7c66c9"],
                  ] as const
                ).map(([dot, label, bg, fg]) => (
                  <span key={label} className="flex items-center gap-2 rounded-lg bg-[#f6f3ff] p-2">
                    <span className="h-[18px] w-[18px] shrink-0 rounded-full" style={{ background: dot }} />
                    <span className="flex flex-1 flex-col gap-1">
                      <Bar w="70%" c="#d9ccfd" />
                      <Bar w="40%" c="#ece6fe" h={4} />
                    </span>
                    <Chip bg={bg} fg={fg}>
                      {label}
                    </Chip>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-[1540px] flex-col px-6 sm:px-10 lg:px-14">
        {/* Our purpose */}
        <section className="flex flex-col gap-10 pb-20 pt-24">
          <div className="grid items-start gap-8 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <Tag dark>02 / OUR PURPOSE</Tag>
              <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.04em]">
                Built around <span className="text-[#8b5cf6]">better hiring experiences.</span>
              </h2>
            </div>
            <div className="flex flex-col items-start gap-5 lg:pt-7">
              <p className="text-[15px] leading-[1.7] text-[#5e5c68]">
                We believe recruitment works better when information, people, and processes stay connected.
                CUS Recruit is built to give hiring teams a more organized way to manage their recruitment
                journey, reduce scattered workflows, and maintain a clear view of every hiring activity.
              </p>
              <Link
                href="/book-a-demo"
                className="whitespace-nowrap rounded-full bg-[#1c1b22] px-6 py-3 text-[13px] font-semibold text-white transition hover:bg-[#2c2a33]"
              >
                Get Started ↗
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-4">
            <div
              className="relative h-[280px] flex-[2_1_340px] overflow-hidden rounded-2xl transition-colors duration-300"
              style={{ background: CAPS[cap].color }}
            >
              <CapPreview index={cap} />
            </div>
            {CAPS.map((c, i) => {
              const on = i === cap;
              return (
                <button
                  key={c.title}
                  type="button"
                  onClick={() => setCap(i)}
                  className="flex flex-[1_1_170px] flex-col justify-between gap-4 rounded-2xl border p-5 text-left transition-all duration-300"
                  style={{
                    height: on ? 280 : 230,
                    background: on ? c.color : "#f6f3ff",
                    borderColor: on ? c.color : "#ecebf0",
                  }}
                >
                  <span className={`${MONO} flex w-full justify-between text-[10px]`}>
                    <span>{pad(i)}</span>
                    <span>↗</span>
                  </span>
                  <span className="flex flex-col gap-1.5">
                    <span className="text-[17px] font-semibold">{c.title}</span>
                    <span className="text-[12px] leading-[1.5] text-[#3d2a2a]">{c.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="border-t border-[#ecebf0]" />

        {/* How it works */}
        <section className="flex flex-col items-center gap-4 pb-24 pt-20 text-center">
          <Tag>• 03 / HOW CUS RECRUIT WORKS</Tag>
          <h2 className="max-w-[900px] text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.04em] [text-wrap:balance]">
            From the first job opening <span className="text-[#8b5cf6]">to the final hiring decision.</span>
          </h2>
          <p className="mb-6 max-w-[640px] text-[15px] leading-[1.6] text-[#5e5c68]">
            CUS Recruit connects the key stages of recruitment in one organized workflow, helping teams manage
            their hiring activities from beginning to end.
          </p>
          <div className="grid w-full gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <div key={i} className="flex min-h-[360px] flex-col gap-4 rounded-2xl p-5" style={{ background: s.bg }}>
                <span className={`${MONO} text-[10px]`}>STEP {pad(i)}</span>
                <span className="text-[44px] font-semibold leading-none tracking-[-0.04em]">{pad(i)}</span>
                <div className="flex flex-1 items-center justify-center overflow-hidden rounded-xl bg-white/30 p-3.5">
                  <StepArt index={i} />
                </div>
                <span className="text-[16px] font-medium leading-[1.35]">{s.text}</span>
              </div>
            ))}
          </div>
        </section>

        {/* What powers CUS Recruit */}
        <section className="flex flex-col gap-8 rounded-3xl bg-[#1c1b22] p-[clamp(1.75rem,4vw,3rem)] text-white">
          <div className="grid items-end gap-6 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <span
                className={`${MONO} self-start whitespace-nowrap rounded-full bg-[#8b5cf6] px-2.5 py-[5px] text-[10px] tracking-[0.1em]`}
              >
                04 / WHAT POWERS CUS RECRUIT
              </span>
              <h2 className="text-[clamp(1.75rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.035em]">
                Everything your hiring team needs.
              </h2>
            </div>
            <p className="text-[14px] leading-[1.6] text-[#b7b3c2]">
              CUS Recruit combines essential recruitment tools into one workspace, giving teams a clearer and
              more structured way to manage their hiring operations.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MODS.map((m, i) => {
              const on = i === mod;
              return (
                <button
                  key={m.title}
                  type="button"
                  onClick={() => setMod(i)}
                  className={`flex flex-col gap-3 rounded-[14px] border p-4 text-left transition-colors ${
                    on ? "border-[#8b5cf6] bg-[#8b5cf6]" : "border-[#3a3742] bg-[#26232d] hover:bg-[#2e2a37]"
                  }`}
                >
                  <span className={`${MONO} flex w-full justify-between gap-2 whitespace-nowrap text-[10px] opacity-85`}>
                    <span>{pad(i)}</span>
                    <span>{on ? `• Live  ${pad(i)} / 04` : ""}</span>
                  </span>
                  <ModPreview index={i} />
                  <span className="text-[15px] font-semibold">{m.title}</span>
                  <span className="text-[12px] leading-[1.5] text-[#e4e0ee]">{m.desc}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="mt-3 flex flex-wrap items-center justify-between gap-8 rounded-3xl bg-[#8b5cf6] p-[clamp(2rem,5vw,3.5rem)] text-white">
          <div className="flex max-w-[700px] flex-[1_1_420px] flex-col gap-4">
            <h2 className="text-[clamp(2rem,4.4vw,3.5rem)] font-bold leading-none tracking-[-0.045em] [text-wrap:balance]">
              One platform. Every hiring activity. Better visibility.
            </h2>
            <p className="text-[15px] leading-[1.6]">
              From job openings to recruitment insights, keep your hiring process connected and organized.
            </p>
          </div>
          <Link
            href="/book-a-demo"
            className="shrink-0 whitespace-nowrap rounded-full bg-[#1c1b22] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#2c2a33]"
          >
            Contact Sales →
          </Link>
        </section>
      </div>

      <div className="h-12" />
      </main>
      <LandingFooter />
    </div>
  );
}
