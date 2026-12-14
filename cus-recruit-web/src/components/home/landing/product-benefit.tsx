"use client";

import Link from "next/link";

import { MONO } from "@/components/home/landing/product-ui";

const POINTS = [
  "Monitor active jobs and applications",
  "Keep track of upcoming interviews",
  "Manage team activity and daily tasks",
];

export function ProductBenefitSection() {
  return (
    <section className="px-6 py-16 sm:px-10 lg:px-14 lg:py-24">
      <div className="mx-auto grid max-w-[1428px] items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-[18px]">
          <div className={`${MONO} text-[11px] tracking-[0.08em] text-[#8b5cf6]`}>● OVERVIEW</div>
          <h2 className="text-[clamp(2.25rem,4.6vw,3.75rem)] font-bold leading-none tracking-[-0.035em] text-[#1f1f22]">
            Hiring <span className="text-[#8b5cf6]">Dashboard</span>
          </h2>
          <p className="max-w-[460px] text-base leading-[1.6] text-[#6b6b73] [text-wrap:pretty]">
            Everything important, right where you need it. Stay on top of your recruitment
            activities with a centralized dashboard. See active jobs, applications, upcoming
            interviews and your hiring pipeline in one place.
          </p>
          <Link
            href="/dashboard"
            className="mt-2 rounded-full bg-[#8b5cf6] px-6 py-3.5 text-[15px] font-semibold text-white transition hover:bg-[#7c4ae8]"
          >
            Discover more →
          </Link>
        </div>

        <ol className="relative flex flex-col gap-11">
          <span
            aria-hidden="true"
            className="absolute bottom-[17px] left-4 top-[17px] w-0.5 bg-[#d9ccfd]"
          />
          {POINTS.map((label, i) => {
            const active = i === 1;
            return (
              <li key={label} className="relative pl-[52px]">
                <span
                  className={`${MONO} absolute left-0 top-0 flex h-[34px] w-[34px] items-center justify-center rounded-full border-2 border-[#8b5cf6] text-[11px] ${
                    active ? "bg-[#8b5cf6] text-white" : "bg-white text-[#8b5cf6]"
                  }`}
                >
                  0{i + 1}
                </span>
                <span
                  className={`block pt-0.5 text-[clamp(1.25rem,2.4vw,1.75rem)] font-semibold leading-tight tracking-[-0.02em] ${
                    active ? "text-[#8b5cf6]" : "text-[#1f1f22]"
                  }`}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
