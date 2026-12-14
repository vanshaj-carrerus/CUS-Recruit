"use client";

import Link from "next/link";

import { MONO } from "@/components/home/landing/product-ui";

const ITEMS = [
  "Monitor application trends over time",
  "Understand pipeline stage distribution",
  "Review hiring and role performance",
];

export function RecruitmentAnalyticsBenefitSection() {
  return (
    <section className="px-6 pt-24 sm:px-10 lg:px-14 lg:pt-[120px]">
      <div className="mx-auto flex max-w-[1428px] flex-col gap-10">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="flex max-w-[560px] flex-col gap-3.5">
            <span className={`${MONO} text-[11px] tracking-[0.1em] text-[#8b5cf6]`}>● OVERVIEW</span>
            <h2 className="text-[clamp(2.25rem,4.5vw,3.5rem)] font-bold leading-none tracking-[-0.035em]">
              Recruitment <span className="text-[#8b5cf6]">Analytics</span>
            </h2>
            <p className="text-[15px] leading-[1.65] text-[#5d5a6a] [text-wrap:pretty]">
              Turn recruitment activity into meaningful insights. Get visibility into your
              recruitment pipeline. Explore application trends, hiring stages and recruitment
              metrics to better understand how your hiring process is performing.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="rounded-full bg-[#8b5cf6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#7a48ee]"
          >
            Discover more →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {ITEMS.map((t, i) => (
            <div
              key={t}
              className="flex min-h-[220px] flex-col justify-between gap-[60px] rounded-[22px] border border-[#e6e1f3] bg-white p-7 transition hover:border-[#8b5cf6]"
            >
              <span
                className={`${MONO} flex h-9 w-9 items-center justify-center rounded-full border border-[#c9bbf9] text-[11px] text-[#8b5cf6]`}
              >
                0{i + 1}
              </span>
              <div className="text-[22px] font-semibold leading-tight tracking-[-0.02em]">{t}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
