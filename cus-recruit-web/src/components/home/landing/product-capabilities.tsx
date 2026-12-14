"use client";

import { useState } from "react";

import { MONO } from "@/components/home/landing/product-ui";

const CAPS = [
  {
    title: "Hiring at a glance",
    desc: "View important hiring information from one centralized workspace.",
    bg: "#b4a3fb",
    ink: "#3d2f7a",
  },
  {
    title: "Application Feed",
    desc: "Keep track of candidate activity and application updates.",
    bg: "#ff9a9e",
    ink: "#7a2f33",
  },
  {
    title: "Daily Schedule",
    desc: "See upcoming interviews and manage your recruitment schedule.",
    bg: "#e9a3f7",
    ink: "#6a2a78",
  },
] as const;

const SHADOW = "shadow-[0_14px_30px_rgba(31,31,34,.12)]";
const CARD = `rounded-2xl bg-white ${SHADOW}`;

function Bars({ heights, color, last }: { heights: number[]; color: string; last: string }) {
  return (
    <div className="flex h-[34px] items-end gap-1">
      {heights.map((h, i) => (
        <div
          key={i}
          className="flex-1 rounded-[3px]"
          style={{ height: `${h}%`, background: i === heights.length - 1 ? last : color }}
        />
      ))}
    </div>
  );
}

function LeftCard({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className={`${CARD} flex flex-col gap-2 p-3.5`}>
        <span className="text-[11px] text-[#6b6b73]">Time to hire</span>
        <div className="flex items-baseline gap-2">
          <span className="text-[26px] font-extrabold tracking-[-0.03em]">18 days</span>
          <span className="rounded-full bg-[#9cfcb4] px-[7px] py-0.5 text-[11px] font-bold text-[#1d6a33]">
            −4
          </span>
        </div>
        <Bars heights={[70, 62, 66, 54, 48, 40]} color="#b4a3fb" last="#1f1f22" />
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className={`${CARD} flex flex-col gap-2 p-3.5`}>
        <span className="text-[11px] text-[#6b6b73]">New today</span>
        <div className="flex items-baseline gap-2">
          <span className="text-[26px] font-extrabold tracking-[-0.03em]">32</span>
          <span className="text-[11px] text-[#6b6b73]">applicants</span>
        </div>
        <Bars heights={[30, 45, 38, 60, 52, 85]} color="#ff9a9e" last="#1f1f22" />
      </div>
    );
  }
  return (
    <div className={`${CARD} flex flex-col gap-2 p-3.5`}>
      <span className="text-[11px] text-[#6b6b73]">Next interview</span>
      <div className="flex items-baseline gap-2">
        <span className="text-[26px] font-extrabold tracking-[-0.03em]">10:00</span>
        <span className="text-[11px] text-[#6b6b73]">in 25 min</span>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <span
            key={i}
            className="h-2 flex-1 rounded-full"
            style={{ background: i < 3 ? "#e9a3f7" : "#f1f1f4" }}
          />
        ))}
      </div>
    </div>
  );
}

function RightCard({ index }: { index: number }) {
  if (index === 0) {
    const bars = [40, 55, 48, 72, 66, 90, 78];
    return (
      <div className={`${CARD} flex flex-col gap-2.5 p-4`}>
        <span className="text-xs font-bold">Hiring overview</span>
        <div className="grid grid-cols-3 gap-2">
          {[
            ["Active jobs", "24", "#f4effe"],
            ["Applications", "1,284", "#fff0f0"],
            ["Interviews", "18", "#eafaff"],
          ].map(([l, v, bg]) => (
            <div key={l} className="flex flex-col gap-0.5 rounded-[10px] p-2.5" style={{ background: bg }}>
              <span className="text-[10px] text-[#6b6b73]">{l}</span>
              <span className="text-[22px] font-extrabold">{v}</span>
            </div>
          ))}
        </div>
        <div className="flex h-[70px] items-end gap-1.5">
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-[5px]"
              style={{ height: `${h}%`, background: i === 5 ? "#8b5cf6" : "#b4a3fb" }}
            />
          ))}
        </div>
      </div>
    );
  }
  if (index === 1) {
    const rows = [
      ["SK", "Sara Khan applied", "Product Designer · 2m ago", "New", "#ff9a9e", "#fff0f0"],
      ["AR", "Ali Raza moved to Interview", "Frontend Engineer · 1h ago", "Stage", "#a3a0f5", "#f6f6f8"],
      ["MO", "Maya Ortiz received offer", "HR Generalist · 3h ago", "Offer", "#9ae8f8", "#f6f6f8"],
    ];
    const badge = ["#ff9a9e", "#ece6fe", "#9cfcb4"];
    return (
      <div className={`${CARD} flex flex-col gap-2.5 p-4`}>
        <span className="text-xs font-bold">Application feed</span>
        {rows.map(([i, t, m, b, c, bg], k) => (
          <div key={i} className="flex items-center gap-2.5 rounded-[10px] p-2" style={{ background: bg }}>
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
              style={{ background: c }}
            >
              {i}
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-xs font-semibold">{t}</span>
              <span className="truncate text-[10px] text-[#6b6b73]">{m}</span>
            </div>
            <span className="rounded-full px-2 py-1 text-[10px] font-bold" style={{ background: badge[k] }}>
              {b}
            </span>
          </div>
        ))}
      </div>
    );
  }
  const rows = [
    ["10:00", "Interview · Product Designer", "#e9a3f7"],
    ["12:30", "Screening call · Frontend Engineer", "#f6f6f8"],
    ["15:00", "Follow-up · HR Generalist", "#f4effe"],
  ];
  return (
    <div className={`${CARD} flex flex-col gap-2.5 p-4`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold">Today’s schedule</span>
        <span className="text-[10px] text-[#6b6b73]">Thu, 6 Nov</span>
      </div>
      {rows.map(([t, l, bg]) => (
        <div key={t} className="grid grid-cols-[42px_minmax(0,1fr)] items-center gap-2">
          <span className="text-[10px] text-[#6b6b73]">{t}</span>
          <div className="rounded-[10px] px-2.5 py-2 text-xs font-semibold" style={{ background: bg }}>
            {l}
          </div>
        </div>
      ))}
    </div>
  );
}

function Toast({ index }: { index: number }) {
  const data = [
    ["Hiring goal 68% reached", "Updated just now", "#b4a3fb"],
    ["Candidate moved to Interview", "Frontend Engineer", "#ff9a9e"],
    ["Interview confirmed", "Product Designer · 10:00", "#e9a3f7"],
  ];
  const [t, s, c] = data[index];
  return (
    <div className="flex items-center gap-2.5 rounded-[14px] bg-[#1f1f22] px-3.5 py-2.5 text-white shadow-[0_14px_30px_rgba(31,31,34,.2)]">
      <span
        className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold text-[#1f1f22]"
        style={{ background: c }}
      >
        ✓
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="whitespace-nowrap text-xs font-bold">{t}</span>
        <span className="whitespace-nowrap text-[10px] text-[#b4b4bb]">{s}</span>
      </div>
    </div>
  );
}

export function ProductCapabilitiesSection() {
  const [active, setActive] = useState(0);
  const cap = CAPS[active];

  return (
    <section id="capabilities" className="scroll-mt-24 px-6 py-16 sm:px-10 lg:px-14 lg:py-24">
      <div className="mx-auto flex max-w-[1428px] flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex max-w-[780px] flex-col items-start gap-5">
            <span
              className={`${MONO} rounded-full bg-[#1f1f22] px-3 py-1.5 text-[11px] tracking-[0.08em] text-white`}
            >
              KEY CAPABILITIES
            </span>
            <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[#1f1f22] [text-wrap:pretty]">
              Designed to make <span className="text-[#8b5cf6]">hiring easier.</span>
            </h2>
          </div>
          <span className="text-[15px] text-[#6b6b73]">
            Explore what you can do with Hiring Dashboard.
          </span>
        </div>

        <div
          className="relative flex min-h-[480px] rounded-[36px] p-4 transition-colors duration-500 sm:min-h-[460px] lg:aspect-[16/7]"
          style={{ background: cap.bg }}
        >
          <div className="relative flex-1 overflow-hidden rounded-[26px]">
            <div className="absolute left-6 top-6 flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-1.5 pr-3.5 shadow-[0_10px_24px_rgba(31,31,34,.12)]">
              <div className="flex">
                {[
                  ["HM", "#a3a0f5"],
                  ["RL", "#ff9a9e"],
                  ["HR", "#9ae8f8"],
                ].map(([t, c], i) => (
                  <span
                    key={t}
                    className={`flex h-[26px] w-[26px] items-center justify-center rounded-full border-2 border-white text-[9px] font-bold ${i > 0 ? "-ml-2" : ""}`}
                    style={{ background: c }}
                  >
                    {t}
                  </span>
                ))}
              </div>
              <span className="whitespace-nowrap text-xs font-semibold">
                Hiring team · <span className="text-[#8b5cf6]">● Live</span>
              </span>
            </div>

            <div className="absolute left-6 top-[88px] hidden w-[min(34%,230px)] sm:block">
              <LeftCard index={active} />
            </div>

            <div className="absolute right-6 top-6 w-[min(60%,440px)] sm:w-[min(52%,440px)]">
              <RightCard index={active} />
            </div>

            <div className="absolute bottom-6 right-6 hidden sm:block">
              <Toast index={active} />
            </div>

            <div className="absolute bottom-[22px] left-6 right-6 flex flex-col gap-2.5">
              <div className="flex items-baseline gap-3.5">
                <span className={`${MONO} text-xs`} style={{ color: cap.ink }}>
                  0{active + 1}
                </span>
                <span className="text-[clamp(1.6rem,4vw,3.25rem)] font-bold leading-none tracking-[-0.04em] text-[#1f1f22]">
                  {cap.title}
                </span>
              </div>
              <span className="max-w-[440px] self-start rounded-[14px] bg-white px-3.5 py-2.5 text-[15px] leading-[1.45] text-[#1f1f22]">
                {cap.desc}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {CAPS.map((c, k) => {
            const on = k === active;
            return (
              <button
                key={c.title}
                type="button"
                onClick={() => setActive(k)}
                onMouseEnter={() => setActive(k)}
                aria-pressed={on}
                className="flex cursor-pointer items-center gap-3 rounded-full border-[1.5px] px-[18px] py-4 text-left text-[15px] font-bold text-[#1f1f22] transition-colors"
                style={{ background: on ? c.bg : "#fff", borderColor: c.bg }}
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ background: on ? "#1f1f22" : c.bg }}
                />
                {c.title}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
