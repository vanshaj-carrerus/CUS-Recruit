"use client";

import Link from "next/link";

import { MONO } from "@/components/home/landing/product-ui";

const STATS = [
  ["12", "Open roles", "#1c1b22"],
  ["8", "Published", "#1d6b35"],
  ["4", "Drafts", "#8b5cf6"],
] as const;

const ROWS = [
  ["PD", "Senior Product Designer", "Design · Remote", "42 applicants", "Published", "#ffd9c4", "#8a3a14", "#dff8e6", "#145a2a"],
  ["FE", "Frontend Engineer", "Engineering · Hybrid", "—", "Draft", "#e1dcff", "#3d3290", "#fff4c2", "#5e5010"],
  ["HR", "HR Business Partner", "People · On-site", "18 applicants", "Published", "#d4f8de", "#1d6b35", "#dff8e6", "#145a2a"],
  ["DA", "Data Analyst", "Finance · Hybrid", "—", "Draft", "#fff2b8", "#6e5e14", "#fff4c2", "#5e5010"],
] as const;

export function JobManagementHero() {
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
              CUS RECRUIT / 03 — PRODUCT
            </span>
          </div>
          <h1 className="text-[clamp(2.6rem,5.2vw,4rem)] font-bold leading-[1.02] tracking-[-0.045em]">
            Create, publish and manage every <span className="text-[#8b5cf6]">job opening.</span>
          </h1>
          <p className="mt-6 max-w-[420px] text-[15px] leading-[1.6] text-[#5c5966] [text-wrap:pretty]">
            Manage your job postings from one workspace. Organize open roles, published jobs and
            drafts while keeping track of recruitment progress.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="#capabilities"
              className="whitespace-nowrap rounded-full bg-[#8b5cf6] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#7c4ae8]"
            >
              Explore capabilities ↓
            </Link>
            <Link
              href="/product"
              className="whitespace-nowrap rounded-full border border-[#1c1b22] px-6 py-3.5 text-sm font-semibold transition hover:bg-[#1c1b22] hover:text-white"
            >
              All products
            </Link>
          </div>
        </div>

        <div className="rounded-[32px] bg-[#8b5cf6] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 px-3 pb-5 pt-2 text-white">
            <span className="text-xl font-bold">Job Management</span>
            <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-[#1c1b22]">
              Workspace · Admin
            </span>
          </div>
          <div className="grid min-h-[330px] grid-cols-[44px_minmax(0,1fr)] gap-3 rounded-[20px] bg-[#f6f2ff] p-3.5 text-[#1c1b22] sm:grid-cols-[52px_minmax(0,1fr)]">
            <div className="flex flex-col items-center gap-3 rounded-[14px] bg-[#1c1b22] py-3">
              <span className="h-5 w-5 rounded-md bg-[#8b5cf6]" />
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="h-[26px] w-[26px] rounded-lg"
                  style={{ background: i === 1 ? "#8b5cf6" : "#3a3942" }}
                />
              ))}
            </div>
            <div className="flex min-w-0 flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2.5">
                <div>
                  <div className={`${MONO} text-[9px] tracking-[0.1em] text-[#8b5cf6]`}>JOBS</div>
                  <div className="whitespace-nowrap text-[15px] font-bold tracking-[-0.02em]">All openings</div>
                </div>
                <span className="whitespace-nowrap rounded-full bg-[#8b5cf6] px-3 py-1.5 text-[11px] font-semibold text-white">
                  + Create job
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {STATS.map(([v, l, c]) => (
                  <div key={l} className="min-w-0 rounded-[14px] bg-[#f7f5fb] px-3.5 py-3">
                    <div className="text-[22px] font-bold tracking-[-0.03em]" style={{ color: c }}>
                      {v}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-[#6b6875]">{l}</div>
                  </div>
                ))}
              </div>
              <div className="flex-1 overflow-hidden rounded-[14px] bg-white px-3.5 pb-0.5 pt-3">
                {ROWS.map(([ini, t, m, a, s, cb, ci, sb, si]) => (
                  <div
                    key={t}
                    className="grid grid-cols-[30px_minmax(0,1fr)_auto] items-center gap-3 border-t border-[#f0eef4] py-2.5 sm:grid-cols-[30px_minmax(0,1fr)_auto_auto]"
                  >
                    <span
                      className="flex h-[30px] w-[30px] items-center justify-center rounded-[9px] text-[10px] font-semibold"
                      style={{ background: cb, color: ci }}
                    >
                      {ini}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold">{t}</span>
                      <span className="mt-px block text-[10px] text-[#8a8794]">{m}</span>
                    </span>
                    <span className="hidden whitespace-nowrap text-[11px] text-[#55525e] sm:block">{a}</span>
                    <span
                      className="whitespace-nowrap rounded-full px-[9px] py-1 text-[10px] font-semibold"
                      style={{ background: sb, color: si }}
                    >
                      {s}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
