"use client";

import Link from "next/link";

import { MONO } from "@/components/home/landing/product-ui";

const ITEMS = [
  "Centralized candidate profiles",
  "Track application stages",
  "Switch between list and board views",
];

export function CandidateManagerBenefitSection() {
  return (
    <section className="px-6 py-16 sm:px-10 lg:px-14 lg:py-24">
      <div className="mx-auto grid max-w-[1428px] items-end gap-x-16 gap-y-12 md:grid-cols-2">
        <div className="flex flex-col gap-[18px]">
          <span className={`${MONO} text-[11px] tracking-[0.12em] text-[#8b5cf6]`}>● OVERVIEW</span>
          <h2 className="text-[clamp(2.25rem,4.5vw,3.5rem)] font-bold leading-none tracking-[-0.04em]">
            Candidate <span className="text-[#8b5cf6]">Management</span>
          </h2>
        </div>
        <div className="flex flex-col items-start gap-5">
          <p className="text-base leading-[1.65] text-[#5c5866] [text-wrap:pretty]">
            A more organized way to manage your talent. Keep candidate information organized and
            follow applications throughout your recruitment process. Review candidate profiles and
            track their progress across hiring stages.
          </p>
          <Link
            href="/dashboard"
            className="rounded-full bg-[#8b5cf6] px-[22px] py-3 text-sm font-semibold text-white transition hover:bg-[#7c4ae8]"
          >
            Discover more →
          </Link>
        </div>
        <div className="grid border-t border-[#1c1a20] md:col-span-2 md:grid-cols-3">
          {ITEMS.map((t, i) => (
            <div
              key={t}
              className="-mr-px flex flex-col gap-10 border-r border-[#ece9f2] py-7 pr-7"
            >
              <span className={`${MONO} text-xs text-[#8b5cf6]`}>0{i + 1}</span>
              <span className="text-[22px] font-medium leading-tight tracking-[-0.02em] [text-wrap:balance]">
                {t}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
