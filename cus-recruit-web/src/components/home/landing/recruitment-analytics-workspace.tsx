"use client";

import Link from "next/link";

import { MONO } from "@/components/home/landing/product-ui";

const CARDS = [
  { t: "Application Trends", d: "Understand how application volume changes over time." },
  { t: "Pipeline Mix", d: "See how candidates are distributed across hiring stages." },
  { t: "Stage Volumes", d: "Review the number of candidates at each stage." },
  { t: "Role Performance", d: "Compare recruitment activity across open positions." },
];

function Line() {
  return (
    <>
      <div className="flex items-baseline justify-between">
        <span className="text-xl font-bold tracking-[-0.03em]">1,248</span>
        <span className={`${MONO} rounded-full bg-white px-[7px] py-[3px] text-[9px] text-[#8b5cf6]`}>+18%</span>
      </div>
      <svg viewBox="0 0 200 70" preserveAspectRatio="none" className="min-h-[60px] w-full flex-1">
        <polygon points="0,70 0,52 28,46 57,50 85,34 114,38 142,22 171,26 200,8 200,70" fill="rgba(255,255,255,.22)" />
        <polyline points="0,52 28,46 57,50 85,34 114,38 142,22 171,26 200,8" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <circle cx="200" cy="8" r="4" fill="#fff" />
      </svg>
    </>
  );
}

function Donut() {
  const l: [string, string][] = [["Applied 42%", "#8b5cf6"], ["Screening 26%", "#a99cf7"], ["Interview 20%", "#ff9a9a"], ["Offer 12%", "#9df5b0"]];
  return (
    <div className="flex flex-1 items-center gap-3.5">
      <div
        className="flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-full"
        style={{ background: "conic-gradient(#8b5cf6 0 42%,#a99cf7 42% 68%,#ff9a9a 68% 88%,#9df5b0 88% 100%)" }}
      >
        <div className="flex h-[52px] w-[52px] flex-col items-center justify-center rounded-full bg-[#f8f6fd]">
          <span className="text-sm font-bold">472</span>
          <span className={`${MONO} text-[9px] text-[#6b6878]`}>total</span>
        </div>
      </div>
      <div className="flex flex-col gap-[5px] text-[11px] text-[#4a4855]">
        {l.map(([t, c]) => (
          <span key={t} className="flex items-center gap-1.5">
            <i className="h-[7px] w-[7px] rounded-sm" style={{ background: c }} />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function Waffle() {
  const s: [string, number, number, string][] = [["Applied", 248, 12, "#8b5cf6"], ["Screen", 142, 8, "#a99cf7"], ["Interview", 64, 4, "#ff9a9a"], ["Offer", 18, 2, "#9df5b0"]];
  return (
    <div className="grid flex-1 grid-cols-4 items-end gap-2.5">
      {s.map(([l, v, n, c]) => (
        <div key={l} className="flex flex-col items-start gap-[5px]">
          <div className="grid grid-cols-[repeat(4,8px)] gap-[3px]">
            {Array.from({ length: 12 }, (_, k) => (
              <i key={k} className="h-2 w-2 rounded-full" style={{ background: k >= 12 - n ? c : "#e6e1f3" }} />
            ))}
          </div>
          <span className="text-[13px] font-bold">{v}</span>
          <span className={`${MONO} text-[9px] text-[#6b6878]`}>{l}</span>
        </div>
      ))}
    </div>
  );
}

function Heat() {
  const rows: [string, number[]][] = [["Designer", [3, 2, 3, 3, 2, 3]], ["Engineer", [2, 3, 2, 1, 2, 2]], ["Sales", [1, 1, 2, 2, 3, 2]], ["Analyst", [1, 0, 1, 1, 1, 2]]];
  const col = ["#e6e1f3", "#c9bbf9", "#a99cf7", "#8b5cf6"];
  return (
    <div className="flex flex-col gap-1">
      {rows.map(([l, a]) => (
        <div key={l} className="flex items-center gap-1.5">
          <span className={`${MONO} w-[58px] whitespace-nowrap text-[9px] text-[#6b6878]`}>{l}</span>
          <div className="grid flex-1 grid-cols-6 gap-[3px]">
            {a.map((x, i) => (
              <i key={i} className="h-4 rounded" style={{ background: col[x] }} />
            ))}
          </div>
        </div>
      ))}
      <div className={`${MONO} mt-0.5 flex items-center justify-end gap-1 text-[9px] text-[#6b6878]`}>
        Low
        {[col[0], col[2], col[3]].map((c) => (
          <i key={c} className="h-1.5 w-2.5 rounded-sm" style={{ background: c }} />
        ))}
        High
      </div>
    </div>
  );
}

export function RecruitmentAnalyticsWorkspaceSection() {
  return (
    <section className="px-6 pb-24 pt-24 sm:px-10 lg:px-14 lg:pb-[120px] lg:pt-[120px]">
      <div className="mx-auto flex max-w-[1428px] flex-col gap-8">
        <div className="flex max-w-[640px] flex-col items-start gap-3.5">
          <span className={`${MONO} rounded-full bg-[#1c1b20] px-2.5 py-[5px] text-[10px] tracking-[0.1em] text-white`}>
            RECRUITMENT INSIGHTS
          </span>
          <h2 className="text-[clamp(2.1rem,4vw,3rem)] font-bold leading-[1.02] tracking-[-0.035em]">
            Understand what is happening across hiring.
          </h2>
          <p className="text-sm text-[#6b6878]">
            Use recruitment metrics to see activity across applications, hiring stages and open roles.
          </p>
        </div>

        <div className="relative flex flex-col gap-4">
          <div className="absolute bottom-0 left-1/2 top-0 hidden w-px bg-[#d9d1f5] lg:block" />
          {CARDS.map((w, i) => {
            const dark = i === 0;
            return (
              <div key={w.t} className={`relative flex ${i % 2 ? "lg:justify-end" : "lg:justify-start"}`}>
                <span
                  className={`${MONO} absolute left-1/2 top-7 z-10 hidden h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border text-[11px] shadow-[0_0_0_4px_#fbfaf8] lg:flex`}
                  style={{
                    background: dark ? "#8b5cf6" : "#fff",
                    color: dark ? "#fff" : "#8b5cf6",
                    borderColor: dark ? "#fbfaf8" : "#e6e1f3",
                  }}
                >
                  0{i + 1}
                </span>
                <div
                  className="flex w-full flex-wrap items-center gap-[18px] rounded-3xl border p-5 lg:w-[calc(50%-40px)]"
                  style={{
                    background: dark ? "#8b5cf6" : "#fff",
                    color: dark ? "#fff" : "#1c1b20",
                    borderColor: dark ? "#8b5cf6" : "#e6e1f3",
                  }}
                >
                  <div className="flex flex-[1_1_160px] flex-col gap-1.5">
                    <span className={`${MONO} text-[11px]`} style={{ color: dark ? "#fff" : "#8b5cf6" }}>
                      0{i + 1} / 04
                    </span>
                    <span className="text-xl font-semibold tracking-[-0.02em]">{w.t}</span>
                    <span className="text-[13px] leading-[1.55]" style={{ color: dark ? "#f1ecff" : "#6b6878" }}>
                      {w.d}
                    </span>
                  </div>
                  <div
                    className="flex min-h-[130px] flex-[1_1_180px] flex-col gap-2 rounded-[14px] p-3"
                    style={{ background: dark ? "rgba(255,255,255,.16)" : "#f8f6fd" }}
                  >
                    {i === 0 ? <Line /> : i === 1 ? <Donut /> : i === 2 ? <Waffle /> : <Heat />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-8 rounded-[28px] bg-[#8b5cf6] p-7 text-white sm:p-12">
          <div className="flex max-w-[560px] flex-[1_1_380px] flex-col gap-3.5">
            <span className="text-[11px] font-bold tracking-[0.04em]">CUS RECRUIT DASHBOARD</span>
            <h2 className="text-[clamp(2rem,4vw,2.875rem)] font-bold leading-[1.02] tracking-[-0.035em]">
              See your hiring operation in one clear view.
            </h2>
            <p className="max-w-[500px] text-sm leading-[1.6]">
              Explore the CUS Recruit dashboard and see how jobs, candidates and recruitment activity
              come together.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="whitespace-nowrap rounded-full bg-[#1c1b20] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#2b2a31]"
          >
            Explore the dashboard →
          </Link>
        </div>

        <div className="flex flex-wrap justify-between gap-3">
          <Link
            href="/product/job-management"
            className="rounded-full border border-[#1c1b20] px-5 py-3 text-[13px] font-semibold transition hover:bg-[#1c1b20] hover:text-white"
          >
            ← Previous feature
          </Link>
          <Link
            href="/product"
            className="rounded-full border border-[#1c1b20] px-5 py-3 text-[13px] font-semibold transition hover:bg-[#1c1b20] hover:text-white"
          >
            All features →
          </Link>
        </div>
      </div>
    </section>
  );
}
