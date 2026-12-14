"use client";

import Link from "next/link";

import { MONO } from "@/components/home/landing/product-ui";

const ITEMS = [
  "Create and publish job openings",
  "Organize published and draft roles",
  "Track applications by job",
];

export function JobManagementBenefitSection() {
  return (
    <section className="px-6 pt-24 sm:px-10 lg:px-14 lg:pt-[120px]">
      <div className="mx-auto max-w-[1428px]">
        <div className="flex flex-wrap items-end justify-between gap-8 pb-10">
          <div className="max-w-[560px]">
            <div className={`${MONO} mb-4 text-[11px] tracking-[0.12em] text-[#8b5cf6]`}>● OVERVIEW</div>
            <h2 className="text-[clamp(2.25rem,5vw,3.5rem)] font-bold leading-none tracking-[-0.035em]">
              Job <span className="text-[#8b5cf6]">Management</span>
            </h2>
          </div>
          <div className="max-w-[440px]">
            <p className="mb-5 text-[15px] leading-[1.65] text-[#5c5966]">
              Take control of every open position. Manage your job postings from one workspace.
              Organize open roles, published jobs and drafts while keeping track of recruitment
              progress.
            </p>
            <Link
              href="/dashboard"
              className="inline-block rounded-full bg-[#8b5cf6] px-5 py-3 text-[13px] font-semibold text-white transition hover:bg-[#7c4ae8]"
            >
              Discover more →
            </Link>
          </div>
        </div>
        <div className="grid border-t border-[#1c1b22] md:grid-cols-3">
          {ITEMS.map((t, i) => (
            <div
              key={t}
              className={`py-9 md:border-r md:border-[#e4e1ea] md:last:border-r-0 ${
                i === 0 ? "pr-7" : "md:px-7"
              } ${i === 1 ? "bg-[#f4f0ff]" : ""}`}
            >
              <div className={`${MONO} mb-12 text-[13px] text-[#8b5cf6]`}>0{i + 1}</div>
              <div
                className="text-2xl font-semibold leading-tight tracking-[-0.02em]"
                style={{ color: i === 1 ? "#8b5cf6" : undefined }}
              >
                {t}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
