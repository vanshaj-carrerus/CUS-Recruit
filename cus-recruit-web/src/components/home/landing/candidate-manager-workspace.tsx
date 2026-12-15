"use client";

import Link from "next/link";
import { useState } from "react";

import { BoardMock } from "@/components/home/landing/candidate-manager-capabilities";
import { MONO } from "@/components/home/landing/product-ui";

const WS = [
  { t: "Candidate Profiles", d: "Keep candidate information and relevant details accessible." },
  { t: "Application History", d: "Review the roles and stages connected to each candidate." },
  { t: "Pipeline Visibility", d: "See where candidates stand across recruitment stages." },
  { t: "Flexible Views", d: "Switch between list and board views to manage applications." },
];

function Panel({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="flex flex-col gap-3.5">
        <div className="flex items-center gap-3">
          <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-[#8b5cf6] text-sm font-bold text-white">
            AK
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[15px] font-bold">Aisha Khan</span>
            <span className="text-xs text-[#6b6775]">Product Designer · Dubai</span>
          </div>
          <span className="ml-auto rounded-full bg-[#9ef5b0] px-2.5 py-1 text-[10px] font-bold">Active</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["Figma", "UX Research", "Prototyping"].map((s) => (
            <span key={s} className="rounded-full bg-[#f3effe] px-2.5 py-[5px] text-[11px]">
              {s}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            ["Experience", "6 years", ""],
            ["Resume", "resume.pdf ↓", "text-[#a99cf0]"],
            ["Email", "aisha.k@mail.com", ""],
            ["Phone", "+971 50 123 4567", ""],
          ].map(([l, v, cls]) => (
            <div key={l} className="flex flex-col gap-1 rounded-xl bg-white p-3">
              <span className="text-[10px] text-[#6b6775]">{l}</span>
              <span className={`text-[13px] font-semibold ${cls}`}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (index === 1) {
    const rows = [
      ["Senior Product Designer", "Moved to Interview", "Interview", "#ff9a9a", "#8b5cf6"],
      ["UX Designer", "Screening completed", "Screening", "#ff9e6b", "#a99cf0"],
      ["Visual Designer", "Application submitted", "Applied", "#f3effe", "#e4ddf8"],
    ];
    return (
      <div className="flex flex-col">
        {rows.map(([t, s, b, bc, dot], i) => (
          <div key={t} className="grid grid-cols-[16px_minmax(0,1fr)_auto] items-start gap-3">
            <div className="flex h-full flex-col items-center">
              <span className="mt-[3px] h-3 w-3 shrink-0 rounded-full" style={{ background: dot }} />
              {i < 2 && <span className="min-h-[30px] w-0.5 flex-1 bg-[#e4ddf8]" />}
            </div>
            <div className={`flex flex-col gap-[3px] ${i < 2 ? "pb-4" : ""}`}>
              <span className="text-sm font-semibold">{t}</span>
              <span className="text-[11px] text-[#6b6775]">{s}</span>
            </div>
            <span
              className="rounded-full px-[9px] py-[3px] text-[10px] font-bold"
              style={{ background: bc, color: i === 2 ? "#6b6775" : "#1c1a20" }}
            >
              {b}
            </span>
          </div>
        ))}
      </div>
    );
  }
  if (index === 2) {
    const rows = [
      ["Applied", 100, "#a99cf0", 12],
      ["Screening", 62, "#ff9e6b", 7],
      ["Interview", 42, "#ff9a9a", 5],
      ["Offer", 18, "#ffef9f", 2],
      ["Hired", 9, "#9ef5b0", 1],
    ] as const;
    return (
      <div className="flex flex-col gap-3">
        {rows.map(([l, w, c, n]) => (
          <div key={l} className="grid grid-cols-[76px_minmax(0,1fr)_24px] items-center gap-2.5 text-xs">
            <span className="font-semibold">{l}</span>
            <div className="h-[22px] rounded-[7px] bg-white">
              <div className="h-full rounded-[7px]" style={{ width: `${w}%`, background: c }} />
            </div>
            <span className={`${MONO} text-[11px] text-[#6b6775]`}>{n}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex gap-1 rounded-full bg-white p-[3px]">
          <span className="px-3.5 py-1.5 text-[11px] text-[#6b6775]">☰ List</span>
          <span className="rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-[#1c1a20]">▦ Board</span>
        </div>
        <span className={`${MONO} text-[10px] text-[#6b6775]`}>19 candidates · 3 stages</span>
      </div>
      <BoardMock bg="#fff" inner="#f3effe" />
    </div>
  );
}

export function CandidateManagerWorkspaceSection() {
  const [active, setActive] = useState(3);
  const w = WS[active];

  return (
    <section className="px-6 pb-8 pt-8 sm:px-10 lg:px-14">
      <div className="mx-auto flex max-w-[1428px] flex-col gap-6">
        <div className="grid gap-12 rounded-[32px] bg-[#f3effe] p-[clamp(28px,5vw,56px)] text-[#1c1a20] md:grid-cols-2">
          <div className="flex flex-col gap-5">
            <span className={`${MONO} self-start rounded-full bg-[#8b5cf6] px-3 py-1.5 text-[11px] tracking-[0.1em] text-white`}>
              CANDIDATE MANAGEMENT
            </span>
            <h2 className="text-[clamp(1.9rem,3.6vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
              Every candidate, clearly organized.
            </h2>
            <p className="text-sm leading-[1.6] text-[#6b6775]">
              Give recruiters a consistent way to review candidate details, understand application
              history and manage progress.
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              {WS.map((x, i) => {
                const on = i === active;
                return (
                  <button
                    key={x.t}
                    type="button"
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    className="flex cursor-pointer flex-col gap-[22px] rounded-2xl border p-4 text-left"
                    style={{
                      background: on ? "#8b5cf6" : "#fff",
                      borderColor: on ? "#8b5cf6" : "#e4ddf8",
                      color: on ? "#fff" : "#1c1a20",
                    }}
                  >
                    <span className={`${MONO} text-[11px] opacity-70`}>0{i + 1}</span>
                    <span className="text-[15px] font-semibold">{x.t}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-3xl bg-white p-6">
            <div className={`${MONO} flex justify-between text-[11px] text-[#6b6775]`}>
              <span>
                <span className="text-[#8b5cf6]">●</span> Live
              </span>
              <span>0{active + 1} / 04</span>
            </div>
            <span className="text-2xl font-semibold tracking-[-0.02em]">{w.t}</span>
            <span className="truncate text-[13px] text-[#6b6775]">{w.d}</span>
            <div className="mt-2 flex min-h-[260px] flex-col justify-center overflow-hidden rounded-2xl border border-[#e4ddf8] bg-[#f7f5fb] p-4 md:h-[290px] md:min-h-0">
              <Panel index={active} />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-5 rounded-[32px] bg-[#8b5cf6] p-[clamp(36px,6vw,72px)] text-center text-white">
          <span className={`${MONO} text-[11px] font-semibold tracking-[0.12em]`}>
            CUS RECRUIT DASHBOARD
          </span>
          <h2 className="max-w-[760px] text-[clamp(2.1rem,5vw,3.75rem)] font-bold leading-none tracking-[-0.04em] [text-wrap:balance]">
            See your hiring operation in one clear view.
          </h2>
          <p className="max-w-[520px] text-[15px] leading-[1.6]">
            Explore the CUS Recruit dashboard and see how jobs, candidates and recruitment activity
            come together.
          </p>
          <Link
            href="/dashboard"
            className="mt-1.5 rounded-full bg-[#1c1a20] px-6 py-3.5 text-sm font-semibold text-white"
          >
            Explore the dashboard →
          </Link>
        </div>

        <div className="flex justify-between gap-3 py-5">
          <Link
            href="/product"
            className="rounded-full border border-[#1c1a20] px-5 py-3 text-[13px] font-semibold transition hover:bg-[#1c1a20] hover:text-white"
          >
            ← Previous feature
          </Link>
          <Link
            href="/product/job-management"
            className="rounded-full border border-[#1c1a20] px-5 py-3 text-[13px] font-semibold transition hover:bg-[#1c1a20] hover:text-white"
          >
            Next feature →
          </Link>
        </div>
      </div>
    </section>
  );
}
