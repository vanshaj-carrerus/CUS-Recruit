"use client";

import { useEffect, useState } from "react";

import { MONO } from "@/components/home/landing/product-ui";

const UP = ["#e3fbe9", "#2f7a45"];
const DOWN = ["#ffe9e9", "#b3474a"];
const MID = ["#fff6d6", "#8a6a00"];

const STEPS = [
  { t: "Review Application Trends", bg: "#ff9466", title: "Applications by source", tag: "This week" },
  { t: "Compare Pipeline Stages", bg: "#a99cf7", title: "Stage conversion", tag: "Live" },
  { t: "Check Stage Volumes", bg: "#9df5b0", title: "Stage load", tag: "vs. capacity" },
  { t: "Evaluate Role Activity", bg: "#fff0a0", title: "Role activity", tag: "18 roles" },
];

function Chip({ c, children }: { c: string[]; children: React.ReactNode }) {
  return (
    <span className={`${MONO} whitespace-nowrap rounded-full px-[7px] py-[3px] text-[10px]`} style={{ background: c[0], color: c[1] }}>
      {children}
    </span>
  );
}

function Sources() {
  const r: [string, string, number, string, string[], string][] = [
    ["LinkedIn", "in", 412, "+14%", UP, "#e6dcfb"],
    ["Careers site", "Cs", 326, "+9%", UP, "#ffe0d2"],
    ["Referrals", "Rf", 188, "+21%", UP, "#d9f9e1"],
    ["Job boards", "Jb", 142, "−6%", DOWN, "#fff3c4"],
  ];
  return (
    <div className="flex flex-col gap-1.5">
      {r.map(([l, i, v, d, ch, c]) => (
        <div key={l} className="flex items-center gap-2.5 rounded-[10px] bg-[#f8f6fd] px-3 py-[9px]">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-semibold" style={{ background: c }}>{i}</span>
          <span className="flex-1 text-xs font-semibold">{l}</span>
          <span className={`${MONO} text-[13px] font-semibold`}>{v}</span>
          <Chip c={ch}>{d}</Chip>
        </div>
      ))}
    </div>
  );
}

function Flow() {
  const r: [string, number, string, string][] = [["Applied", 248, "57%", "#efe9fe"], ["Screen", 142, "45%", "#e6dcfb"], ["Interview", 64, "28%", "#d9ccfb"], ["Offer", 18, "", "#c9bbf9"]];
  return (
    <>
      <div className="flex items-stretch gap-1">
        {r.map(([l, v, conv, c]) => (
          <div key={l} className="flex flex-1 items-center gap-1">
            <div className="flex flex-1 flex-col items-center gap-1 rounded-[10px] px-2 py-3" style={{ background: c }}>
              <span className="text-lg font-bold tracking-[-0.02em]">{v}</span>
              <span className="text-[10px] text-[#4a4855]">{l}</span>
            </div>
            {conv && (
              <span className={`${MONO} flex flex-col items-center text-[10px] text-[#8b5cf6]`}>
                <span>→</span>
                <span>{conv}</span>
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-between border-t border-[#f1edf9] pt-2.5 text-[11px] text-[#6b6878]">
        <span>Overall conversion</span>
        <span className={`${MONO} text-xs font-semibold text-[#1c1b20]`}>7.3%</span>
      </div>
    </>
  );
}

function Meters() {
  const r: [string, number, number, string, string[]][] = [["Applied", 248, 9, "High", MID], ["Screening", 142, 7, "On track", UP], ["Interview", 64, 8, "Bottleneck", DOWN], ["Offer", 18, 3, "On track", UP]];
  return (
    <div className="flex flex-col gap-2.5">
      {r.map(([l, v, n, s, ch]) => (
        <div key={l} className="flex flex-col gap-[5px]">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">
              {l} <span className={`${MONO} font-medium text-[#6b6878]`}>{v}</span>
            </span>
            <Chip c={ch}>{s}</Chip>
          </div>
          <div className="grid grid-cols-10 gap-[3px]">
            {Array.from({ length: 10 }, (_, k) => (
              <i key={k} className="h-2 rounded-sm" style={{ background: k < n ? (ch === DOWN ? "#ff9a9a" : "#8b5cf6") : "#f1edf9" }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Roles() {
  const r: [string, string, number, number, string, string[], string][] = [
    ["Product Designer", "PD", 186, 3, "Active", UP, "#e6dcfb"],
    ["Frontend Engineer", "FE", 152, 4, "Active", UP, "#ffe0d2"],
    ["Sales Lead", "SL", 97, 2, "Steady", MID, "#d9f9e1"],
    ["Data Analyst", "DA", 71, 1, "Slow", DOWN, "#fff3c4"],
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {r.map(([l, i, a, o, s, ch, c]) => (
        <div key={l} className="flex flex-col gap-2 rounded-xl border border-[#ece7f7] p-2.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full text-[10px] font-semibold" style={{ background: c }}>{i}</span>
            <Chip c={ch}>{s}</Chip>
          </div>
          <span className="text-xs font-semibold">{l}</span>
          <div className={`${MONO} flex justify-between text-[10px] text-[#6b6878]`}>
            <span>{a} apps</span>
            <span>{o} open</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function RecruitmentAnalyticsPipelineSection() {
  const [step, setStep] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setStep((s) => (s + 1) % 4), 3500);
    return () => clearInterval(id);
  }, [paused]);

  const cur = STEPS[step];

  return (
    <section className="px-6 pt-24 sm:px-10 lg:px-14 lg:pt-[120px]">
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative mx-auto flex max-w-[1428px] flex-col gap-10 overflow-hidden rounded-[36px] p-7 transition-colors duration-500 sm:p-12 lg:gap-16 lg:p-[72px]"
        style={{ background: cur.bg }}
      >
        <span className="pointer-events-none absolute -right-40 -top-52 h-[520px] w-[520px] rounded-full bg-white/[.28]" />
        <span className="pointer-events-none absolute -bottom-36 -left-32 h-[340px] w-[340px] rounded-full bg-white/[.22]" />
        <div className="relative flex flex-col items-center gap-[18px] text-center">
          <span className={`${MONO} rounded-full bg-white px-3 py-1.5 text-[11px] tracking-[0.1em] text-[#8b5cf6]`}>
            ● HOW IT FITS INTO YOUR WORKFLOW
          </span>
          <h2 className="max-w-[900px] text-[clamp(2.25rem,5.4vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.045em] [text-wrap:balance]">
            Turn recruitment activity into <span className="text-[#8b5cf6]">clearer decisions.</span>
          </h2>
          <p className="max-w-[480px] text-base leading-[1.6] text-[#3d3b45] [text-wrap:pretty]">
            Review application movement, understand pipeline distribution and identify how different
            roles are performing.
          </p>
        </div>
        <div className="relative flex flex-wrap items-stretch gap-5">
          <div className="flex flex-[1_1_300px] flex-col gap-2.5">
            {STEPS.map((s, i) => {
              const a = i === step;
              return (
                <button
                  key={s.t}
                  type="button"
                  onClick={() => setStep(i)}
                  className="flex flex-1 cursor-pointer flex-col justify-center gap-3 rounded-[20px] px-5 py-[18px] text-left transition"
                  style={{
                    background: a ? "#fff" : "rgba(255,255,255,.45)",
                    boxShadow: a ? "0 14px 30px rgba(28,27,32,.10)" : "none",
                  }}
                >
                  <span className="flex items-center gap-3.5">
                    <span
                      className={`${MONO} flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[10px]`}
                      style={{ background: a ? "#8b5cf6" : "#fff", color: a ? "#fff" : "#8b5cf6" }}
                    >
                      0{i + 1}
                    </span>
                    <span className="flex-1 text-[17px] font-semibold tracking-[-0.015em]">{s.t}</span>
                    <span className="text-lg text-[#8b5cf6]" style={{ opacity: a ? 1 : 0 }}>→</span>
                  </span>
                  <span className="flex h-[3px] overflow-hidden rounded-full bg-[#f1edf9]" style={{ opacity: a ? 1 : 0 }}>
                    <span className="h-full w-full rounded-full bg-[#8b5cf6]" />
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-[1.5_1_420px] flex-col gap-[18px] rounded-[28px] bg-white/50 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`${MONO} whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[10px] tracking-[0.1em] text-[#8b5cf6]`}>
                  STEP 0{step + 1} / 04
                </span>
                <span className="text-[clamp(1.25rem,2.2vw,1.625rem)] font-bold tracking-[-0.03em]">{cur.t}</span>
              </div>
              <div className="flex gap-1.5">
                {STEPS.map((_, i) => (
                  <span
                    key={i}
                    className="h-1.5 rounded-full bg-white transition-all duration-300"
                    style={{ width: i === step ? 24 : 6, opacity: i === step ? 1 : 0.35 }}
                  />
                ))}
              </div>
            </div>
            <div className="flex min-h-[280px] flex-1 items-center justify-center p-5">
              <div className="flex w-full max-w-[460px] flex-col gap-3.5 rounded-2xl bg-white p-[18px] shadow-[0_14px_34px_rgba(28,27,32,.12)]">
                <div className="flex items-center justify-between gap-2.5">
                  <span className="text-[13px] font-bold">{cur.title}</span>
                  <span className={`${MONO} whitespace-nowrap rounded-full bg-[#f4f0ff] px-2 py-1 text-[10px] text-[#8b5cf6]`}>{cur.tag}</span>
                </div>
                {step === 0 ? <Sources /> : step === 1 ? <Flow /> : step === 2 ? <Meters /> : <Roles />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
