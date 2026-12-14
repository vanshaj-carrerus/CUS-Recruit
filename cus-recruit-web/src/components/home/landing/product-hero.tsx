"use client";

import Link from "next/link";

import { MONO } from "@/components/home/landing/product-ui";

const STATS = [
  ["Active jobs", "24", "#f4effe"],
  ["Applications", "1,284", "#fff0f0"],
  ["Interviews", "18", "#eafaff"],
] as const;

const BARS = [
  ["Applied", 92, "#8b5cf6"],
  ["Screen", 64, "#b4a3fb"],
  ["Interview", 42, "#ff9a9e"],
  ["Offer", 24, "#9ae8f8"],
  ["Hired", 12, "#9cfcb4"],
] as const;

const TODAY = [
  ["Product Designer", "10:00 · Interview", "#a3a0f5"],
  ["Frontend Engineer", "13:30 · Screening", "#ff9a9e"],
  ["HR Generalist", "16:00 · Follow-up", "#ffeda0"],
] as const;

function HeroDashboard() {
  return (
    <div className="flex min-h-[320px] flex-1 flex-col gap-3 rounded-[18px] bg-white p-4 text-[#1f1f22]">
      <div className="grid grid-cols-3 gap-2.5">
        {STATS.map(([label, value, bg]) => (
          <div key={label} className="flex flex-col gap-1 rounded-xl p-3" style={{ background: bg }}>
            <span className="text-[11px] text-[#6b6b73]">{label}</span>
            <span className="text-2xl font-extrabold tracking-[-0.03em]">{value}</span>
          </div>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-[1.4fr_1fr] gap-2.5">
        <div className="flex flex-col gap-2.5 rounded-xl border border-[#ece9f3] p-3">
          <span className="text-xs font-bold">Hiring pipeline</span>
          <div className="flex min-h-[110px] flex-1 items-end gap-2">
            {BARS.map(([label, h, c]) => (
              <div key={label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <div className="w-full rounded-md" style={{ height: `${h}%`, background: c }} />
                <span className="text-[9px] text-[#6b6b73]">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 rounded-xl border border-[#ece9f3] p-3">
          <span className="text-xs font-bold">Today</span>
          {TODAY.map(([title, meta, c]) => (
            <div key={title} className="flex items-center gap-2">
              <span className="h-6 w-6 shrink-0 rounded-full" style={{ background: c }} />
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-[11px] font-semibold">{title}</span>
                <span className="truncate text-[10px] text-[#6b6b73]">{meta}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProductHero() {
  return (
    <section className="px-6 pb-8 pt-12 sm:px-10 lg:px-14 lg:pt-16">
      <div className="mx-auto grid max-w-[1428px] items-center gap-12 lg:grid-cols-2 lg:gap-12">
        <div className="flex flex-col items-start gap-7">
          <div className="flex flex-col items-start gap-3.5">
            <Link href="/product" className="text-sm font-semibold text-[#8b5cf6]">
              ← All Product Features
            </Link>
            <span
              className={`${MONO} rounded-full border border-[#d9ccfd] bg-[#f4effe] px-3 py-1.5 text-[11px] tracking-[0.08em] text-[#8b5cf6]`}
            >
              CUS RECRUIT / 01 — PRODUCT
            </span>
          </div>

          <h1 className="text-[clamp(2.75rem,6vw,4.75rem)] font-bold leading-none tracking-[-0.035em] text-[#1f1f22]">
            Your entire hiring operation.{" "}
            <span className="text-[#8b5cf6]">One clear view.</span>
          </h1>

          <p className="max-w-[500px] text-lg leading-[1.55] text-[#6b6b73] [text-wrap:pretty]">
            Stay on top of your recruitment activities with a centralized dashboard. See active
            jobs, applications, upcoming interviews and your hiring pipeline in one place.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="#capabilities"
              className="rounded-full bg-[#8b5cf6] px-[26px] py-[15px] text-[15px] font-semibold text-white transition hover:bg-[#7c4ae8]"
            >
              Explore capabilities ↓
            </Link>
            <Link
              href="/product"
              className="rounded-full border-[1.5px] border-[#1f1f22] px-[26px] py-3.5 text-[15px] font-semibold text-[#1f1f22] transition hover:bg-[#1f1f22] hover:text-white"
            >
              All products
            </Link>
          </div>
        </div>

        <div className="flex min-h-[440px] flex-col gap-5 rounded-[32px] bg-[#8b5cf6] p-7">
          <div className="flex flex-wrap items-center justify-between gap-4 text-white">
            <div>
              <div className={`${MONO} text-[11px] tracking-[0.08em] opacity-85`}>CUS RECRUIT</div>
              <div className="mt-1 text-[22px] font-bold">Hiring Dashboard</div>
            </div>
            <span className="rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-[#1f1f22]">
              Workspace · Admin
            </span>
          </div>
          <HeroDashboard />
        </div>
      </div>
    </section>
  );
}
