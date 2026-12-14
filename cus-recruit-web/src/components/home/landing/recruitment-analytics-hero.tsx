"use client";

import Link from "next/link";

import { MONO } from "@/components/home/landing/product-ui";

const BARS = [40, 55, 48, 70, 62, 92, 75, 58];
const PIPE = [
  ["Applied", "100%", "#1c1b22"],
  ["Screening", "62%", "#8b5cf6"],
  ["Interview", "34%", "#ff9a9a"],
  ["Offer", "12%", "#9df5b0"],
] as const;

export function RecruitmentAnalyticsHero() {
  return (
    <section className="px-6 pt-14 sm:px-10 lg:px-14 lg:pt-[72px]">
      <div className="mx-auto grid max-w-[1428px] items-center gap-14 lg:grid-cols-2">
        <div>
          <div className="mb-6 flex flex-col items-start gap-2.5">
            <Link href="/product" className="whitespace-nowrap text-[13px] text-[#8b5cf6]">
              ← All Product Features
            </Link>
            <span
              className={`${MONO} rounded-full border border-[#dcd2fb] bg-[#f4f0ff] px-3 py-[5px] text-[11px] tracking-[0.08em] text-[#8b5cf6]`}
            >
              CUS RECRUIT / 04 — PRODUCT
            </span>
          </div>
          <h1 className="text-[clamp(2.6rem,5.2vw,4.5rem)] font-bold leading-none tracking-[-0.045em]">
            Understand your hiring performance <span className="text-[#8b5cf6]">with data.</span>
          </h1>
          <p className="mt-6 max-w-[440px] text-base leading-[1.6] text-[#5d5a6a] [text-wrap:pretty]">
            Get visibility into your recruitment pipeline. Explore application trends, hiring stages
            and recruitment metrics to better understand how your hiring process is performing.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="#capabilities"
              className="whitespace-nowrap rounded-full bg-[#8b5cf6] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#7a48ee]"
            >
              Explore capabilities ↓
            </Link>
            <Link
              href="/product"
              className="whitespace-nowrap rounded-full border border-[#1c1b20] px-6 py-3.5 text-sm font-semibold transition hover:bg-[#1c1b20] hover:text-white"
            >
              All products
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-[18px] rounded-[28px] bg-[#8b5cf6] p-[22px]">
          <div className="flex flex-wrap items-center justify-between gap-3 text-white">
            <div className="flex flex-col gap-1">
              <span className={`${MONO} text-[10px] tracking-[0.1em] opacity-85`}>CUS RECRUIT</span>
              <span className="text-lg font-bold">Recruitment Analytics</span>
            </div>
            <span className="rounded-full bg-white px-3 py-[7px] text-xs font-medium text-[#1c1b20]">
              Workspace · Admin
            </span>
          </div>
          <div
            className="flex flex-col gap-2.5 rounded-[18px] p-3.5"
            style={{ background: "repeating-linear-gradient(135deg,#efeafe 0 14px,#e4dcfc 14px 28px)" }}
          >
            <div className="grid grid-cols-3 gap-2">
              {[
                ["Applications", "1,248", "+12%", "#2f7a45", false],
                ["In pipeline", "472", "6 stages", "#8b5cf6", false],
                ["Open roles", "18", "4 teams", "#a99cf7", true],
              ].map(([l, v, d, c, dark]) => (
                <div
                  key={l as string}
                  className="flex min-w-0 flex-col gap-1 rounded-xl p-3"
                  style={{ background: dark ? "#1c1b20" : "#fff", color: dark ? "#fff" : undefined }}
                >
                  <span className="truncate text-[11px]" style={{ color: dark ? "#b9b6c4" : "#6b6878" }}>
                    {l}
                  </span>
                  <span className="text-[22px] font-bold tracking-[-0.03em]">{v}</span>
                  <span className={`${MONO} text-[10px]`} style={{ color: c as string }}>
                    {d}
                  </span>
                </div>
              ))}
            </div>
            <div className="grid min-h-[170px] grid-cols-[1.5fr_1fr] gap-2">
              <div className="flex flex-col gap-2.5 rounded-xl bg-white p-3">
                <span className="text-xs font-bold">Application trends</span>
                <div className="flex min-h-[90px] flex-1 items-end gap-1.5">
                  {BARS.map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-[5px]"
                      style={{ height: `${h}%`, background: h === 92 ? "#8b5cf6" : "#e6e1f3" }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2 rounded-xl bg-white p-3">
                <span className="text-xs font-bold">Pipeline</span>
                <div className="flex flex-col gap-[7px] text-[10px] text-[#6b6878]">
                  {PIPE.map(([l, w, c]) => (
                    <div key={l} className="flex flex-col gap-[3px]">
                      <span>{l}</span>
                      <div className="h-[7px] rounded" style={{ width: w, background: c }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
