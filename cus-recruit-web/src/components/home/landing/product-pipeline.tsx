"use client";

import { useState } from "react";

import { MONO } from "@/components/home/landing/product-ui";

const STEPS = [
  { title: "Review Hiring Overview", bg: "#ff9466", ink: "#6e2e12" },
  { title: "Track Application Activity", bg: "#a3a0f5", ink: "#2f2c7a" },
  { title: "Manage Daily Schedule", bg: "#9cfcb4", ink: "#1d6a33" },
  { title: "Monitor Team Activity", bg: "#ffeda0", ink: "#6e5a12" },
] as const;

const CARD =
  "flex w-full max-w-[460px] flex-col gap-3 rounded-[20px] bg-white p-5 shadow-[0_24px_50px_rgba(31,31,34,.12)]";

function Row({
  init,
  name,
  meta,
  color,
  badge,
  badgeBg,
  bg,
}: {
  init: string;
  name: string;
  meta: string;
  color: string;
  badge: string;
  badgeBg: string;
  bg: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl p-2.5" style={{ background: bg }}>
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
        style={{ background: color }}
      >
        {init}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[13px] font-semibold">{name}</span>
        <span className="truncate text-[11px] text-[#6b6b73]">{meta}</span>
      </div>
      <span
        className="whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold"
        style={{ background: badgeBg }}
      >
        {badge}
      </span>
    </div>
  );
}

function Stage({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className={CARD}>
        <div className="flex items-center justify-between">
          <span className="whitespace-nowrap text-sm font-bold">Hiring overview</span>
          <span className="whitespace-nowrap text-[11px] text-[#6b6b73]">This month</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            ["Open roles", "24"],
            ["Applications", "1,284"],
            ["Hired", "9"],
          ].map(([l, v]) => (
            <div key={l} className="flex flex-col gap-0.5 rounded-xl bg-[#fff1ea] p-3">
              <span className="text-[11px] text-[#6b6b73]">{l}</span>
              <span className="text-2xl font-extrabold">{v}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between gap-2 whitespace-nowrap text-[11px] text-[#6b6b73]">
          <span>Hiring goal</span>
          <span>68%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-[#f1f1f4]">
          <div className="h-full w-[68%] rounded-full bg-[#ff9466]" />
        </div>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className={CARD}>
        <div className="flex items-center justify-between gap-2">
          <span className="whitespace-nowrap text-sm font-bold">Application activity</span>
          <span className="whitespace-nowrap text-[11px] text-[#6b6b73]">Last 24h</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            ["Applied", "32", "#f2f1fe"],
            ["Screening", "14", "#f6f6f8"],
            ["Interview", "8", "#f6f6f8"],
            ["Offer", "3", "#f6f6f8"],
          ].map(([l, v, bg]) => (
            <div key={l} className="flex flex-col rounded-[10px] p-2" style={{ background: bg }}>
              <span className="text-[10px] text-[#6b6b73]">{l}</span>
              <span className="text-lg font-extrabold">{v}</span>
            </div>
          ))}
        </div>
        <Row init="SK" name="Sara Khan" meta="Product Designer · 2m ago" color="#a3a0f5" badge="Applied" badgeBg="#a3a0f5" bg="#f2f1fe" />
        <Row init="AR" name="Ali Raza" meta="Frontend Engineer · 1h ago" color="#ff9a9e" badge="Interview" badgeBg="#ece6fe" bg="#f6f6f8" />
        <Row init="MO" name="Maya Ortiz" meta="HR Generalist · 3h ago" color="#9ae8f8" badge="Offer" badgeBg="#9cfcb4" bg="#f6f6f8" />
        <div className="flex items-center justify-between gap-2 border-t border-[#f1f1f4] pt-1">
          <span className="whitespace-nowrap text-[11px] text-[#6b6b73]">57 candidates in pipeline</span>
          <span className="whitespace-nowrap text-[11px] font-bold text-[#8b5cf6]">View all →</span>
        </div>
      </div>
    );
  }
  if (index === 2) {
    return (
      <div className={CARD}>
        <div className="flex items-center justify-between">
          <span className="whitespace-nowrap text-sm font-bold">Today’s schedule</span>
          <span className="whitespace-nowrap text-[11px] text-[#6b6b73]">3 events</span>
        </div>
        {[
          ["10:00", "Interview · Product Designer", "#9cfcb4"],
          ["12:30", "Screening call · Frontend Engineer", "#f6f6f8"],
          ["15:00", "Follow-up · HR Generalist", "#f6f6f8"],
        ].map(([t, l, bg]) => (
          <div key={t} className="grid grid-cols-[46px_minmax(0,1fr)] items-center gap-2.5">
            <span className="text-[11px] text-[#6b6b73]">{t}</span>
            <div className="rounded-xl p-3 text-[13px] font-semibold" style={{ background: bg }}>
              {l}
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-2">
        <span className="whitespace-nowrap text-sm font-bold">Team activity</span>
        <div className="flex">
          {["#ffeda0", "#a3a0f5", "#ff9466", "#9ae8f8"].map((c, i) => (
            <span
              key={c}
              className={`h-6 w-6 rounded-full border-2 border-white ${i > 0 ? "-ml-2" : ""}`}
              style={{ background: c }}
            />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {[
          ["Actions today", "46", "#fff8d6"],
          ["Pending", "7", "#f6f6f8"],
          ["Feedback due", "3", "#f6f6f8"],
        ].map(([l, v, bg]) => (
          <div key={l} className="flex flex-col rounded-[10px] p-2" style={{ background: bg }}>
            <span className="text-[10px] text-[#6b6b73]">{l}</span>
            <span className="text-lg font-extrabold">{v}</span>
          </div>
        ))}
      </div>
      {[
        ["RL", "#ffeda0", "Recruiter", "scheduled an interview", "Product Designer · Sara Khan", "5m"],
        ["HM", "#a3a0f5", "Hiring manager", "left feedback", "Frontend Engineer · Ali Raza", "40m"],
        ["HR", "#ff9466", "HR", "approved an offer", "HR Generalist · Maya Ortiz", "2h"],
      ].map(([i, c, who, what, meta, ago]) => (
        <div key={i} className="flex items-center gap-3">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
            style={{ background: c }}
          >
            {i}
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-[13px]">
              <b>{who}</b> {what}
            </span>
            <span className="text-[11px] text-[#6b6b73]">{meta}</span>
          </div>
          <span className="whitespace-nowrap text-[11px] text-[#9a9aa2]">{ago}</span>
        </div>
      ))}
      <div className="flex items-center gap-2.5 rounded-xl bg-[#fff8d6] p-2.5">
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#ff9466]" />
        <span className="flex-1 text-xs font-semibold">2 interview scorecards awaiting review</span>
        <span className="whitespace-nowrap text-[11px] font-bold text-[#8b5cf6]">Review →</span>
      </div>
    </div>
  );
}

export function ProductPipelineSection() {
  const [active, setActive] = useState(0);
  const step = STEPS[active];

  return (
    <section className="px-6 py-16 sm:px-10 lg:px-14 lg:py-24">
      <div className="mx-auto grid max-w-[1428px] items-stretch gap-[clamp(1.5rem,4vw,3.5rem)] lg:grid-cols-2">
        <div className="flex flex-col gap-8">
          <div className="flex max-w-[720px] flex-col gap-4">
            <span className={`${MONO} text-[11px] tracking-[0.08em] text-[#8b5cf6]`}>
              ● HOW IT FITS INTO YOUR WORKFLOW
            </span>
            <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[#1f1f22] [text-wrap:pretty]">
              A clearer view of your <span className="text-[#8b5cf6]">hiring day.</span>
            </h2>
            <p className="text-base leading-[1.6] text-[#6b6b73]">
              Move from your overall hiring picture to the daily actions that keep recruitment
              moving.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {STEPS.map((s, k) => {
              const on = k === active;
              return (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setActive(k)}
                  onMouseEnter={() => setActive(k)}
                  aria-pressed={on}
                  className="flex cursor-pointer items-center gap-4 rounded-[18px] px-4 py-3.5 text-left transition-colors"
                  style={{ background: on ? "#f6f6f8" : "transparent" }}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold"
                    style={{ background: s.bg, color: s.ink }}
                  >
                    0{k + 1}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className={`${MONO} text-[10px] text-[#9a9aa2]`}>STEP 0{k + 1}</span>
                    <span
                      className="text-[17px] font-bold"
                      style={{ color: on ? "#1f1f22" : "#9a9aa2" }}
                    >
                      {s.title}
                    </span>
                  </span>
                  <span className="text-base" style={{ color: on ? "#1f1f22" : "#9a9aa2" }}>
                    {on ? "→" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="relative flex min-h-[480px] flex-col gap-6 overflow-hidden rounded-[36px] p-[clamp(1.25rem,3vw,2.25rem)] text-[#1f1f22] transition-colors duration-500"
          style={{ background: step.bg }}
        >
          <div className="flex flex-1 items-center justify-center">
            <Stage index={active} />
          </div>
          <span className="max-w-[320px] text-[clamp(1.5rem,2.6vw,2.125rem)] font-bold leading-[1.05] tracking-[-0.03em]">
            {step.title}
          </span>
        </div>
      </div>
    </section>
  );
}
