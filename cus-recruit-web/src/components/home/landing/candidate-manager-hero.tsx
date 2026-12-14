"use client";

import Link from "next/link";

import { MONO } from "@/components/home/landing/product-ui";

function Card({
  init,
  name,
  role,
  color,
  active,
}: {
  init: string;
  name: string;
  role: string;
  color: string;
  active?: boolean;
}) {
  return (
    <div
      className={`flex flex-col gap-2 rounded-[9px] bg-white p-2 ${
        active ? "border-[1.5px] border-[#8b5cf6]" : "shadow-[0_1px_2px_rgba(28,26,32,.06)]"
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[8px] font-bold"
          style={{ background: color }}
        >
          {init}
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-[10px] font-semibold">{name}</span>
          <span className="truncate text-[9px] text-[#6b6775]">{role}</span>
        </div>
      </div>
      {active && (
        <div className="h-1 overflow-hidden rounded-full bg-[#ece6fd]">
          <div className="h-full w-[60%] bg-[#8b5cf6]" />
        </div>
      )}
    </div>
  );
}

function Col({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-[#f7f5fb] p-2">
      <div className="flex items-center justify-between px-0.5 pb-1 text-[10px] font-semibold">
        <span>{title}</span>
        <span className={`${MONO} text-[9px] text-[#6b6775]`}>{count}</span>
      </div>
      {children}
    </div>
  );
}

export function CandidateManagerHero() {
  return (
    <section className="px-6 pb-8 pt-12 sm:px-10 lg:px-14 lg:pt-16">
      <div className="mx-auto grid max-w-[1428px] items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-[22px]">
          <div className="flex flex-col items-start gap-3.5">
            <Link href="/product" className="text-sm text-[#8b5cf6]">
              ← All Product Features
            </Link>
            <span
              className={`${MONO} rounded-full border border-[#ddd2fb] bg-[#f3effe] px-3.5 py-1.5 text-[11px] tracking-[0.08em] text-[#8b5cf6]`}
            >
              CUS RECRUIT / 02 — PRODUCT
            </span>
          </div>
          <h1 className="text-[clamp(2.75rem,6vw,4.75rem)] font-bold leading-none tracking-[-0.045em] [text-wrap:balance]">
            Every candidate. Every stage. <span className="text-[#8b5cf6]">All organized.</span>
          </h1>
          <p className="max-w-[490px] text-[17px] leading-[1.65] text-[#5c5866] [text-wrap:pretty]">
            Keep candidate information organized and follow applications throughout your
            recruitment process. Review candidate profiles and track their progress across hiring
            stages.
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
              className="rounded-full border border-[#1c1a20] px-[26px] py-[14px] text-[15px] font-medium transition hover:bg-[#1c1a20] hover:text-white"
            >
              All products
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-[22px] rounded-[32px] bg-[#8b5cf6] p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 text-white">
            <div className="flex flex-col gap-1.5">
              <span className={`${MONO} text-[10px] tracking-[0.12em] opacity-85`}>CUS RECRUIT</span>
              <span className="text-[22px] font-bold tracking-[-0.01em]">Candidate Management</span>
            </div>
            <span className="rounded-full bg-white px-4 py-2.5 text-[13px] font-medium text-[#1c1a20]">
              Workspace · Admin
            </span>
          </div>
          <div className="flex min-h-[300px] flex-col gap-3 rounded-[18px] bg-white p-3.5 text-[#1c1a20]">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex gap-1 rounded-full bg-[#f3effe] p-[3px]">
                <span className="px-3 py-[5px] text-[11px] font-medium text-[#6b6775]">List</span>
                <span className="rounded-full bg-[#8b5cf6] px-3 py-[5px] text-[11px] font-semibold text-white">
                  Board
                </span>
              </div>
              <div className="flex h-[26px] max-w-[180px] flex-1 items-center rounded-full border border-[#ece9f2] px-3 text-[10px] text-[#a7a2b0]">
                Search candidates
              </div>
            </div>
            <div className="grid flex-1 grid-cols-3 gap-2">
              <Col title="Applied" count={12}>
                <Card init="AK" name="Aisha Khan" role="Product Designer" color="#a99cf0" />
                <Card init="DM" name="Daniel Moore" role="Frontend Engineer" color="#ffef9f" />
                <Card init="SR" name="Sara Ruiz" role="Data Analyst" color="#9ef5b0" />
              </Col>
              <Col title="Interview" count={5}>
                <Card init="JL" name="James Lee" role="Backend Engineer" color="#ff9a9a" active />
                <Card init="MN" name="Mia Novak" role="UX Researcher" color="#ff9e6b" />
              </Col>
              <Col title="Offer" count={2}>
                <Card init="OB" name="Omar Bakr" role="Product Manager" color="#a99cf0" />
                <span className="mt-0.5 self-start rounded-full bg-[#9ef5b0] px-[9px] py-1 text-[9px] font-semibold">
                  Move to Decision
                </span>
              </Col>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
