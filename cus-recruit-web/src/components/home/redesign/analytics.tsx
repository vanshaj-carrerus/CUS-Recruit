"use client";

import { useState, type ReactNode } from "react";

import { cssVars, Eyebrow, Meter } from "./ui";

const TONES = ["#a78bfa", "#ff9c9c", "#ee9af0", "#a0e8f5", "#9af7b8"];

function SmallLabel({ children }: { children: ReactNode }) {
  return <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-[#55516a]">{children}</span>;
}

function Tag({ children, bg = "#ece9f1", color = "#1c1a22" }: { children: ReactNode; bg?: string; color?: string }) {
  return (
    <span className="whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold" style={{ background: bg, color }}>
      {children}
    </span>
  );
}

/* ── Scenes ───────────────────────────────────────────────────────── */

function GoalsScene() {
  const teams = [
    { name: "Engineering", score: "8 / 10", pct: 80, color: "#a78bfa" },
    { name: "Design", score: "4 / 5", pct: 80, color: "#ee9af0" },
    { name: "Sales", score: "6 / 9", pct: 67, color: "#9af7b8" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-6">
      <span
        className="flex h-[120px] w-[120px] shrink-0 items-center justify-center rounded-full shadow-[0_0_32px_rgba(139,92,246,0.35)]"
        style={{ background: "conic-gradient(#a78bfa 75%, #ece9f1 0)" }}
      >
        <span className="flex h-[106px] w-[106px] flex-col items-center justify-center rounded-full bg-[#f6f4f9]">
          <span className="text-[29px] font-extrabold leading-none tracking-[-0.04em]">18/24</span>
          <span className="mt-0.5 text-[8px] font-bold text-[#55516a]">hires vs goal</span>
        </span>
      </span>
      <div className="flex min-w-[180px] flex-1 flex-col gap-3">
        <SmallLabel>By team · Q4</SmallLabel>
        {teams.map((t) => (
          <div key={t.name} className="flex flex-col gap-[5px]">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-[#55516a]">{t.name}</span>
              <span className="font-extrabold">{t.score}</span>
            </div>
            <Meter value={t.pct} color={t.color} track="#ece9f1" grow />
          </div>
        ))}
      </div>
    </div>
  );
}

function InsightsScene() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ee9af0] text-sm font-extrabold">
          MC
        </span>
        <div className="flex flex-1 flex-col gap-0.5">
          <span className="text-sm font-extrabold">Maya Chen</span>
          <span className="text-[11px] text-[#55516a]">Frontend Engineer · 3 interviews</span>
        </div>
        <Tag bg="#9af7b8">Strong yes</Tag>
      </div>
      <div className="flex flex-col gap-1.5">
        <SmallLabel>Interviewer sentiment</SmallLabel>
        <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-[5px]">
          <span className="flex-[7] bg-[#9af7b8]" />
          <span className="flex-[2] bg-[#a78bfa]" />
          <span className="flex-1 bg-[#ff9c9c]" />
        </div>
        <div className="flex flex-wrap gap-x-3.5 text-[10px] text-[#55516a]">
          <span>70% positive</span>
          <span>20% neutral</span>
          <span>10% concern</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Tag>Systems thinking</Tag>
        <Tag>Clear communicator</Tag>
        <Tag bg="rgba(139,92,246,.35)">React expert</Tag>
      </div>
    </div>
  );
}

function JobPerformanceScene() {
  const kpis = [
    { label: "Views", value: "12.4k", delta: "↑ 32%" },
    { label: "Apply rate", value: "8.2%", delta: "↑ 1.4 pts" },
  ];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2.5">
        {kpis.map((k) => (
          <div key={k.label} className="flex flex-1 flex-col gap-0.5 rounded-xl bg-[#f6f4f9] px-3 py-2.5">
            <SmallLabel>{k.label}</SmallLabel>
            <span className="text-[22px] font-extrabold tracking-[-0.03em]">{k.value}</span>
            <span className="text-[10px] font-bold text-[#1f9a54]">{k.delta}</span>
          </div>
        ))}
      </div>
      <svg viewBox="0 0 100 80" preserveAspectRatio="none" className="block h-[90px] w-full" aria-hidden="true">
        <defs>
          <linearGradient id="home-an-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8b5cf6" stopOpacity=".55" />
            <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="0,80 0,70 14,62 28,66 42,48 56,52 70,32 84,26 100,10 100,80" fill="url(#home-an-fill)" />
        <polyline
          points="0,70 14,62 28,66 42,48 56,52 70,32 84,26 100,10"
          fill="none"
          stroke="#a78bfa"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

function ProgressScene() {
  const stages = [
    { label: "Applied", n: 480, w: 100, a: 0.55 },
    { label: "Screened", n: 160, w: 72, a: 0.47 },
    { label: "Interview", n: 48, w: 50, a: 0.39 },
    { label: "Offer", n: 12, w: 32, a: 0.31 },
    { label: "Hired", n: 8, w: 22, a: 1 },
  ];
  return (
    <div className="flex flex-col gap-4">
      <SmallLabel>Pipeline · Frontend Lead</SmallLabel>
      <div className="flex flex-col gap-[7px]">
        {stages.map((s, i) => {
          const last = i === stages.length - 1;
          return (
            <div key={s.label} className="flex items-center gap-2.5">
              <span className="w-[62px] text-[11px] font-semibold text-[#55516a]">{s.label}</span>
              <span className="flex-1">
                <span
                  className="home-grow flex h-[22px] items-center justify-end rounded-md pr-2 text-[11px] font-extrabold"
                  style={{
                    width: `${s.w}%`,
                    background: last ? "#a78bfa" : `rgba(167,139,250,${s.a})`,
                    color: last ? "#fff" : "#1c1a22",
                    boxShadow: last ? "0 0 20px rgba(139,92,246,.5)" : "none",
                    ...cssVars({ "--delay": `${i * 0.1}s` }),
                  }}
                >
                  {s.n}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BestCandidatesScene() {
  const ranked = [
    { i: "MC", bg: "#ee9af0", name: "Maya Chen", sub: "React · 6 yrs · Berlin", score: 96 },
    { i: "JS", bg: "#ff9f6e", name: "Jon Silva", sub: "React · 5 yrs · Lisbon", score: 89 },
    { i: "RL", bg: "#5fd48b", name: "Rae Lin", sub: "Vue · 4 yrs · Remote", score: 84 },
  ];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        {ranked.map((r, idx) => {
          const top = idx === 0;
          return (
            <div
              key={r.i}
              className={`flex items-center gap-3 rounded-xl px-3 py-[7px] ${top ? "bg-[rgba(139,92,246,.14)] shadow-[inset_0_0_0_1px_rgba(167,139,250,.6)]" : "bg-[#f9f8fb]"}`}
            >
              <span className={`w-3.5 text-[11px] font-extrabold ${top ? "text-[#8b5cf6]" : "text-[#55516a]"}`}>{idx + 1}</span>
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold"
                style={{ background: r.bg }}
              >
                {r.i}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-px">
                <span className="text-xs font-extrabold">{r.name}</span>
                <span className="text-[10px] text-[#55516a]">{r.sub}</span>
              </div>
              <span className={`text-base font-extrabold ${top ? "text-[#8b5cf6]" : ""}`}>{r.score}</span>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#55516a]">
        <span>
          Ranked from <b className="text-[#1c1a22]">248 applicants</b> · Frontend Lead
        </span>
        <span>Updated 2h ago</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Tag bg="#efe9ff" color="#6d4fd8">Skills match 40%</Tag>
        <Tag bg="#efe9ff" color="#6d4fd8">Experience 30%</Tag>
        <Tag bg="#efe9ff" color="#6d4fd8">Interview score 30%</Tag>
      </div>
    </div>
  );
}

const INSIGHTS = [
  {
    title: "Align Your Hiring Goals",
    desc: "Track hiring performance, monitor recruitment activity, and stay aligned with your hiring goals.",
    Scene: GoalsScene,
  },
  {
    title: "Capture Candidate Insights",
    desc: "Understand candidate engagement, pipeline movement, and recruitment performance at every stage.",
    Scene: InsightsScene,
  },
  {
    title: "Optimize Job Performance",
    desc: "Identify which jobs and hiring channels are performing best and where improvements are needed.",
    Scene: JobPerformanceScene,
  },
  {
    title: "Track Hiring Progress",
    desc: "Monitor open positions, candidate pipelines, interviews, offers, and hiring progress in real time.",
    Scene: ProgressScene,
  },
  {
    title: "Find Your Best Candidates",
    desc: "Use recruitment data to identify high-performing candidates and improve your hiring strategy.",
    Scene: BestCandidatesScene,
  },
];

export function Analytics() {
  const [active, setActive] = useState(0);
  const cur = INSIGHTS[active];
  const tone = TONES[active];
  const Scene = cur.Scene;

  return (
    <section className="flex flex-col items-center gap-7 pb-20 sm:pb-[110px]">
      <div className="flex max-w-[640px] flex-col items-center gap-3.5 text-center">
        <Eyebrow>ANALYTICS</Eyebrow>
        <h2 className="m-0 text-[clamp(30px,3.4vw,40px)] font-bold leading-[1.1] tracking-[-0.03em]">
          Analytics That Makes <span className="text-[#8b5cf6]">Data Speak</span>
        </h2>
        <p className="m-0 text-sm leading-[1.6] text-[#55516a]">
          Turn recruitment data into actionable insights and make better hiring decisions.
        </p>
      </div>

      <div
        className="flex max-w-full flex-wrap justify-center gap-1 rounded-[28px] bg-[#1c1a22] p-1.5 shadow-[0_14px_34px_rgba(28,26,34,0.18)] sm:rounded-full"
        role="tablist"
        aria-label="Analytics insights"
      >
        {INSIGHTS.map((m, i) => {
          const on = i === active;
          return (
            <button
              key={m.title}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-semibold transition-colors duration-200 ${on ? "" : "text-[#b9b6c3] hover:text-white"}`}
              style={on ? { background: TONES[i], color: "#1c1a22" } : undefined}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  background: on ? "#1c1a22" : TONES[i],
                  boxShadow: `0 0 0 3px ${on ? "rgba(28,26,34,.15)" : "rgba(255,255,255,.06)"}`,
                }}
              />
              {m.title}
            </button>
          );
        })}
      </div>

      <div className="grid w-full grid-cols-1 gap-3 rounded-3xl border-[1.5px] border-[#1c1a22] bg-white p-3 md:grid-cols-2">
        <div className="flex flex-col justify-between gap-6 p-[clamp(14px,2vw,24px)]">
          <div className="flex flex-col items-start gap-3.5">
            <span className="home-mono text-[10px] tracking-[0.1em] text-[#8e8a9c]">
              INSIGHT {String(active + 1).padStart(2, "0")} / 05
            </span>
            <div className="text-[clamp(26px,2.8vw,34px)] font-bold leading-[1.1] tracking-[-0.03em]">{cur.title}</div>
            <div className="max-w-[400px] text-sm leading-[1.6] text-[#55516a]">{cur.desc}</div>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-dashed border-[#d8d5de] pt-4">
            <span className="home-mono flex items-center gap-1.5 text-[10px]">
              <span className="h-2 w-2 rounded-full border-[1.5px] border-[#1c1a22]" style={{ background: tone }} />
              LIVE INSIGHTS
            </span>
            <button
              type="button"
              onClick={() => setActive((a) => (a + 1) % INSIGHTS.length)}
              aria-label="Next insight"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#1c1a22] text-base text-white transition hover:bg-black"
            >
              →
            </button>
          </div>
        </div>
        <div
          className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl md:h-[300px] p-[clamp(16px,2.4vw,28px)] transition-[background] duration-300"
          style={{ background: tone }}
        >
          <div key={active} className="w-full max-w-[440px] rounded-[14px] bg-white p-[18px] shadow-[0_12px_30px_rgba(28,26,34,0.12)]">
            <Scene />
          </div>
        </div>
      </div>
    </section>
  );
}
