"use client";

import { useState } from "react";

import { MONO } from "@/components/home/landing/product-ui";

const CAPS = [
  { t: "Application Trends", d: "Understand how applications change over a selected period.", c: "#a99cf7" },
  { t: "Pipeline Distribution", d: "See candidates across different recruitment stages.", c: "#ff9a9a" },
  { t: "Role Performance", d: "Review applications and activity across your open roles.", c: "#9df5b0" },
];

type Stat = [string, string, string, string];

const STATS: Stat[][] = [
  [
    ["Total", "1,282", "+18% vs last year", "#2f7a45"],
    ["Monthly avg", "160", "8 months", "#6b6878"],
    ["Peak month", "Aug", "212 received", "#8b5cf6"],
  ],
  [
    ["In pipeline", "472", "18 open roles", "#6b6878"],
    ["Screen → Intv", "45%", "+6 pts", "#2f7a45"],
    ["Offer rate", "6%", "of applicants", "#8b5cf6"],
  ],
  [
    ["Roles tracked", "18", "4 teams", "#6b6878"],
    ["Avg time to hire", "24d", "−3 days", "#2f7a45"],
    ["Hires", "11", "this quarter", "#8b5cf6"],
  ],
];

const TITLES = [
  ["Monthly applications", "Jan – Aug"],
  ["Candidates by stage", "All open roles"],
  ["Top roles this quarter", "Q3"],
];

function Lolli() {
  const pts: [string, number][] = [["Jan", 120], ["Feb", 138], ["Mar", 131], ["Apr", 164], ["May", 152], ["Jun", 189], ["Jul", 176], ["Aug", 212]];
  return (
    <>
      <div className="flex h-[110px] items-end gap-1.5 border-b border-[#ece7f7] pb-1">
        {pts.map(([l, v]) => {
          const peak = v === 212;
          return (
            <div key={l} className="flex h-full flex-1 flex-col items-center justify-end">
              <span className={`${MONO} mb-1 text-[10px]`} style={{ color: peak ? "#8b5cf6" : "#6b6878" }}>
                {v}
              </span>
              <span
                className="h-3 w-3 rounded-full border-[3px]"
                style={{ background: peak ? "#8b5cf6" : "#c9bbf9", borderColor: peak ? "#e6dcfb" : "#fff" }}
              />
              <span className="w-0.5" style={{ height: Math.round(((v - 100) / 112) * 70), background: peak ? "#8b5cf6" : "#c9bbf9" }} />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1.5">
        {pts.map(([l]) => (
          <span key={l} className={`${MONO} flex-1 text-center text-[10px] text-[#6b6878]`}>
            {l}
          </span>
        ))}
      </div>
    </>
  );
}

function Stack() {
  const segs: [string, number, string][] = [["Applied", 198, "#1c1b20"], ["Screening", 122, "#8b5cf6"], ["Interview", 94, "#a99cf7"], ["Assessment", 40, "#ff9a9a"], ["Offer", 18, "#9df5b0"]];
  return (
    <>
      <div className="flex h-7 gap-0.5 overflow-hidden rounded-lg">
        {segs.map(([l, v, c]) => (
          <div key={l} style={{ width: `${(v / 472) * 100}%`, background: c }} />
        ))}
      </div>
      <div className="flex flex-col">
        {segs.map(([l, v, c]) => (
          <div key={l} className="flex items-center gap-2.5 border-b border-[#f1edf9] py-1.5 text-xs">
            <span className="h-2 w-2 rounded-sm" style={{ background: c }} />
            <span className="flex-1">{l}</span>
            <span className={`${MONO} font-semibold`}>{v}</span>
            <span className={`${MONO} w-10 text-right text-[10px] text-[#6b6878]`}>{Math.round((v / 472) * 100)}%</span>
          </div>
        ))}
      </div>
    </>
  );
}

function Table() {
  const rows: [string, number, number, number, string][] = [["Product Designer", 186, 24, 18, "#a99cf7"], ["Frontend Engineer", 152, 19, 26, "#ff9a9a"], ["Sales Lead", 97, 14, 21, "#9df5b0"], ["Data Analyst", 71, 8, 33, "#fff0a0"]];
  const g = "grid grid-cols-[22px_minmax(0,1fr)_44px_44px_44px] gap-2";
  return (
    <div className="flex flex-col text-xs">
      <div className={`${g} ${MONO} border-b border-[#ece7f7] pb-1.5 text-[10px] text-[#6b6878]`}>
        <span>#</span><span>ROLE</span><span className="text-right">APPS</span><span className="text-right">INTV</span><span className="text-right">DAYS</span>
      </div>
      {rows.map(([l, a, i, d, c], k) => (
        <div key={l} className={`${g} items-center border-b border-[#f1edf9] py-2`}>
          <span className={`${MONO} flex h-5 w-5 items-center justify-center rounded-md text-[10px]`} style={{ background: c }}>{k + 1}</span>
          <span className="truncate font-semibold">{l}</span>
          <span className={`${MONO} text-right`}>{a}</span>
          <span className={`${MONO} text-right`}>{i}</span>
          <span className={`${MONO} text-right`} style={{ color: d > 30 ? "#b3474a" : undefined }}>{d}d</span>
        </div>
      ))}
    </div>
  );
}

export function RecruitmentAnalyticsCapabilitiesSection() {
  const [active, setActive] = useState(1);
  const cap = CAPS[active];

  return (
    <section id="capabilities" className="scroll-mt-24 px-6 pt-24 sm:px-10 lg:px-14 lg:pt-[120px]">
      <div className="mx-auto grid max-w-[1428px] items-stretch gap-10 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <span className={`${MONO} self-start rounded-full bg-[#1c1b20] px-2.5 py-[5px] text-[10px] tracking-[0.1em] text-white`}>
            KEY CAPABILITIES
          </span>
          <h2 className="text-[clamp(2.1rem,4vw,3rem)] font-bold leading-[1.02] tracking-[-0.035em]">
            Designed to make <span className="text-[#8b5cf6]">hiring performance clearer.</span>
          </h2>
          <p className="text-sm text-[#6b6878]">Explore what you can do with Recruitment Analytics.</p>
          <div className="mt-2 flex flex-col gap-2.5">
            {CAPS.map((c, i) => {
              const on = i === active;
              return (
                <button
                  key={c.t}
                  type="button"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  className="flex cursor-pointer items-center gap-3.5 rounded-[18px] border px-5 py-[18px] text-left text-[15px] font-semibold"
                  style={{ background: on ? c.c : "#fff", borderColor: on ? c.c : "#e6dcfb" }}
                >
                  <span className={`${MONO} text-[11px]`} style={{ color: on ? "#1c1b20" : "#8b5cf6" }}>0{i + 1}</span>
                  <span className="flex-1">{c.t}</span>
                  <span className="h-2 w-2 rounded-full" style={{ background: on ? "#1c1b20" : c.c }} />
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex rounded-[28px] p-3 transition-colors duration-300" style={{ background: cap.c }}>
          <div className="flex flex-1 flex-col justify-center gap-4 rounded-[20px] p-6">
            <div className="flex justify-center">
              <div className="flex w-full max-w-[460px] flex-col gap-3.5 rounded-2xl bg-white p-[18px] shadow-[0_14px_34px_rgba(28,27,32,.14)]">
                <div className="flex items-center justify-between gap-2.5">
                  <span className="text-[13px] font-bold">{TITLES[active][0]}</span>
                  <span className={`${MONO} whitespace-nowrap rounded-full bg-[#f4f0ff] px-2 py-1 text-[10px] text-[#6b6878]`}>{TITLES[active][1]}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {STATS[active].map(([l, v, d, c]) => (
                    <div key={l} className="flex min-w-0 flex-col gap-0.5 rounded-[10px] bg-[#f8f6fd] p-2.5">
                      <span className="truncate text-[11px] text-[#6b6878]">{l}</span>
                      <span className="text-lg font-bold tracking-[-0.02em]">{v}</span>
                      <span className={`${MONO} truncate text-[10px]`} style={{ color: c }}>{d}</span>
                    </div>
                  ))}
                </div>
                {active === 0 ? <Lolli /> : active === 1 ? <Stack /> : <Table />}
              </div>
            </div>
            <div className="mx-auto flex w-full max-w-[440px]">
              <span className="rounded-[10px] bg-white px-3 py-2 text-[13px]">{cap.d}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
