"use client";

import { useState } from "react";

import { MONO } from "@/components/home/landing/product-ui";

const WF = [
  { n: "01", t: "Create Job", bg: "#ff9f6e", lab: "#8a3a14", ink: "#3d1a08", ghost: "#ffb48f" },
  { n: "02", t: "Prepare Job Details", bg: "#a99df5", lab: "#3d3290", ink: "#1e1850", ghost: "#b8aef8" },
  { n: "03", t: "Publish Opening", bg: "#9df5b4", lab: "#1d6b35", ink: "#0d3a1b", ghost: "#b3f8c5" },
  { n: "04", t: "Review Applications", bg: "#fff0a3", lab: "#6e5e14", ink: "#3a310a", ghost: "#fff4bc" },
];

const FLOAT = "absolute z-[5] rounded-2xl bg-white px-3.5 py-2.5 shadow-[0_18px_36px_-14px_rgba(0,0,0,.4)]";

function Check({ title, sub, color }: { title: string; sub: string; color: string }) {
  return (
    <>
      <span className="flex h-7 w-7 items-center justify-center rounded-[9px] text-[11px] font-bold" style={{ background: color }}>
        ✓
      </span>
      <span>
        <span className="block text-xs font-bold">{title}</span>
        <span className="mt-px block text-[10px] opacity-65">{sub}</span>
      </span>
    </>
  );
}

function S1() {
  return (
    <div className="relative mx-auto min-h-[380px] w-full max-w-[460px]">
      <div className={`${FLOAT} left-0 top-1 flex items-center gap-2.5 whitespace-nowrap text-[#3d1a08]`}>
        <Check title="Recent: Data Analyst" sub="Draft · edited 1h ago" color="#ffb48f" />
      </div>
      <div className="absolute bottom-1.5 right-[4%] z-[5] whitespace-nowrap rounded-full bg-[#3d1a08] px-3.5 py-[9px] text-[11px] font-semibold text-white">
        12 templates →
      </div>
      <div className="absolute left-1/2 top-1/2 -ml-[100px] -mt-[125px] flex h-[250px] w-[200px] -translate-x-[90px] -rotate-12 flex-col rounded-[22px] bg-white p-[18px] text-[#3d1a08] shadow-[0_24px_40px_-20px_rgba(61,26,8,.5)]">
        <span className={`${MONO} text-[9px] tracking-[0.1em] opacity-70`}>TEMPLATE</span>
        <span className="mt-auto whitespace-nowrap text-lg font-bold leading-[1.1] tracking-[-0.03em]">Engineering role</span>
        <span className="mt-1.5 whitespace-nowrap text-[11px] opacity-70">Pre-filled skills</span>
      </div>
      <div className="absolute left-1/2 top-1/2 -ml-[100px] -mt-[125px] flex h-[250px] w-[200px] translate-x-[90px] rotate-[10deg] flex-col rounded-[22px] bg-[#ffd3bc] p-[18px] text-[#3d1a08] shadow-[0_24px_40px_-20px_rgba(61,26,8,.5)]">
        <span className={`${MONO} text-[9px] tracking-[0.1em] opacity-70`}>TEMPLATE</span>
        <span className="mt-auto whitespace-nowrap text-lg font-bold leading-[1.1] tracking-[-0.03em]">Design role</span>
        <span className="mt-1.5 whitespace-nowrap text-[11px] opacity-70">Portfolio required</span>
      </div>
      <div className="absolute left-1/2 top-1/2 z-[2] -ml-[105px] -mt-[135px] flex h-[270px] w-[210px] flex-col items-start rounded-3xl bg-[#3d1a08] p-5 text-white shadow-[0_30px_50px_-20px_rgba(61,26,8,.6)]">
        <span className={`${MONO} text-[9px] tracking-[0.1em] text-[#ffb48f]`}>START FROM</span>
        <span className="my-auto flex h-[72px] w-[72px] items-center justify-center self-center rounded-full border-2 border-dashed border-[#ff9f6e] text-[34px] text-[#ff9f6e]">
          +
        </span>
        <span className="whitespace-nowrap text-xl font-bold tracking-[-0.03em]">Blank job</span>
        <span className="mt-1.5 whitespace-nowrap text-[11px] text-[#e8c6b4]">Start a new opening</span>
      </div>
    </div>
  );
}

function S2() {
  const nav = [
    ["Overview", 2], ["Description", 2], ["Requirements", 1], ["Location", 2], ["Salary", 0], ["Questions", 0],
  ] as const;
  return (
    <div className="relative mx-auto max-w-[500px] px-2 pb-10 pt-11">
      <div className="absolute inset-[0_30px_14px_50px] rotate-3 rounded-[28px] bg-[#1e1850] opacity-90" />
      <div className="relative overflow-hidden rounded-[22px] bg-white shadow-[0_40px_70px_-30px_rgba(30,24,80,.6)]">
        <div className="flex items-center justify-between border-b border-[#f0eef4] px-4 py-3">
          <div className="flex gap-[5px]">
            {["#ff9c9c", "#fff0a3", "#9df5b4"].map((c) => (
              <span key={c} className="h-2 w-2 rounded-full" style={{ background: c }} />
            ))}
          </div>
          <span className={`${MONO} whitespace-nowrap text-[9px] tracking-[0.1em] text-[#8a8794]`}>PRODUCT DESIGNER</span>
          <span className="rounded-full bg-[#1e1850] px-[9px] py-1 text-[10px] font-semibold text-white">Save</span>
        </div>
        <div className="grid grid-cols-[120px_minmax(0,1fr)]">
          <div className="flex flex-col gap-0.5 border-r border-[#f0eef4] px-2 py-3">
            {nav.map(([l, s]) => (
              <div
                key={l}
                className="flex items-center gap-2 rounded-[10px] px-2.5 py-2 text-[11px] font-semibold"
                style={{ background: s === 1 ? "#eeebff" : "transparent", color: s ? "#1e1850" : "#9a97a4" }}
              >
                <span
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border-[1.5px] text-[9px]"
                  style={{
                    background: s === 2 ? "#1e1850" : s === 1 ? "#a99df5" : "transparent",
                    borderColor: s ? "#1e1850" : "#d6d3de",
                    color: s === 2 ? "#fff" : "#1e1850",
                  }}
                >
                  {s === 2 ? "✓" : s === 1 ? "●" : ""}
                </span>
                {l}
              </div>
            ))}
          </div>
          <div className="flex min-w-0 flex-col gap-[9px] p-4">
            <span className={`${MONO} text-[9px] tracking-[0.1em] text-[#8a8794]`}>REQUIREMENTS</span>
            <span className="text-[15px] font-bold tracking-[-0.02em] text-[#1e1850]">What you&apos;ll bring</span>
            {[100, 88, 64].map((w) => (
              <span key={w} className="block h-[7px] rounded bg-[#eeebff]" style={{ width: `${w}%` }} />
            ))}
            <div className="mt-1 flex flex-wrap gap-[5px]">
              {["Figma", "UX research", "Design systems"].map((s) => (
                <span key={s} className="rounded-[7px] bg-[#a99df5] px-2 py-1 text-[10px] font-semibold text-[#1e1850]">{s}</span>
              ))}
              <span className="rounded-[7px] border border-dashed border-[#a99df5] px-2 py-1 text-[10px] font-semibold text-[#1e1850]">+ Add skill</span>
            </div>
            <div className="mt-1.5 rounded-xl bg-[#f7f5fb] px-3 py-2.5">
              <div className="mb-2 flex justify-between text-[10px] text-[#6b6875]">
                <span>Experience</span>
                <b className="whitespace-nowrap text-[#1e1850]">5+ years</b>
              </div>
              <div className="relative h-1 rounded bg-[#e4deff]">
                <span className="absolute inset-y-0 left-0 w-[58%] rounded bg-[#1e1850]" />
                <span className="absolute left-[58%] top-1/2 -ml-[7px] -mt-[7px] h-3.5 w-3.5 rounded-full border-[3px] border-[#1e1850] bg-white" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -right-2.5 top-[-34px] z-[5] flex items-center gap-2.5 rounded-[20px] bg-[#1e1850] p-3 text-white shadow-[0_18px_36px_-14px_rgba(0,0,0,.5)]">
        <span
          className="flex h-[46px] w-[46px] items-center justify-center rounded-full"
          style={{ background: "conic-gradient(#a99df5 0 75%, #3d3290 75% 100%)" }}
        >
          <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#1e1850] text-[11px] font-bold">75%</span>
        </span>
        <span className="whitespace-nowrap text-[11px] leading-[1.3] text-[#d9d6e0]">
          Details<br />
          <b className="text-white">3 of 4 done</b>
        </span>
      </div>
      <div className={`${FLOAT} -left-4 bottom-2 flex items-center gap-2.5 whitespace-nowrap text-[#1e1850]`}>
        <Check title="Approved by manager" sub="Salary range · 2m ago" color="#9df5b4" />
      </div>
    </div>
  );
}

function S3() {
  const chips = [
    ["left-0 top-[14%]", "Careers page", "#fff", "#0d3a1b"],
    ["right-0 top-[30%]", "Job boards", "#0d3a1b", "#fff"],
    ["left-[8%] bottom-[10%]", "Team referrals", "#fff", "#0d3a1b"],
  ];
  return (
    <div className="relative mx-auto min-h-[380px] w-full max-w-[460px]">
      <div className={`${FLOAT} left-0 top-0 flex items-center gap-2.5 whitespace-nowrap text-[#0d3a1b]`}>
        <Check title="Opening published" sub="Senior Product Designer" color="#9df5b4" />
      </div>
      <div className="absolute bottom-0 right-0 z-[5] rounded-[20px] bg-[#0d3a1b] px-4 py-3.5 text-white shadow-[0_18px_36px_-14px_rgba(0,0,0,.5)]">
        <div className={`${MONO} text-[9px] tracking-[0.1em] text-[#9df5b4]`}>VIEWS · 24H</div>
        <div className="mt-1.5 flex items-end gap-3">
          <span className="text-[26px] font-extrabold tracking-[-0.04em]">1,284</span>
          <span className="flex h-7 items-end gap-[3px]">
            {[30, 50, 40, 70, 60, 90, 100].map((h, i) => (
              <span key={i} className="w-[5px] rounded-sm bg-[#9df5b4]" style={{ height: `${h}%` }} />
            ))}
          </span>
        </div>
      </div>
      <div className="absolute left-1/2 top-1/2 -ml-[130px] -mt-[130px] h-[260px] w-[260px] rounded-full border-[1.5px] border-dashed border-[#1d6b35] opacity-50" />
      <div className="absolute left-1/2 top-1/2 -ml-[85px] -mt-[85px] h-[170px] w-[170px] rounded-full border-[1.5px] border-[#1d6b35]/35" />
      <div className="absolute left-1/2 top-1/2 -ml-[52px] -mt-[52px] flex h-[104px] w-[104px] flex-col items-center justify-center rounded-full bg-[#0d3a1b] text-white shadow-[0_0_0_10px_rgba(13,58,27,.12)]">
        <span className={`${MONO} text-[9px] tracking-[0.1em] text-[#9df5b4]`}>STATUS</span>
        <span className="text-[22px] font-extrabold tracking-[-0.03em]">Live</span>
      </div>
      {chips.map(([pos, l, bg, fg]) => (
        <span
          key={l}
          className={`absolute ${pos} flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-semibold shadow-[0_12px_24px_-12px_rgba(13,58,27,.5)]`}
          style={{ background: bg, color: fg }}
        >
          <span className="h-2 w-2 rounded-full bg-[#1d6b35]" />
          {l}
        </span>
      ))}
    </div>
  );
}

function S4() {
  return (
    <div className="relative mx-auto min-h-[380px] w-[min(100%,380px)] pt-5">
      <div className={`${FLOAT} -right-6 top-0 flex items-center gap-2.5 !bg-[#3a310a] whitespace-nowrap text-white`}>
        <span className="flex">
          {[["JO", "#e1dcff", "#3d3290"], ["LC", "#d4f8de", "#1d6b35"], ["+9", "#fff0a3", "#3a310a"]].map(([t, b, c], i) => (
            <span
              key={t}
              className={`flex h-[26px] w-[26px] items-center justify-center rounded-full border-2 border-[#3a310a] text-[9px] font-bold ${i ? "-ml-2" : ""}`}
              style={{ background: b, color: c }}
            >
              {t}
            </span>
          ))}
        </span>
        <span className="text-[11px]"><b>24</b> to review</span>
      </div>
      <div className={`${FLOAT} -left-7 bottom-2.5 flex items-center gap-2.5 whitespace-nowrap text-[#3a310a]`}>
        <Check title="Interview scheduled" sub="James Okafor · Thu 10:00" color="#9df5b4" />
      </div>
      <div className="absolute inset-[30px_24px_50px] rotate-6 rounded-3xl bg-[#ffe58a]" />
      <div className="absolute inset-[20px_12px_60px] -rotate-[4deg] rounded-3xl bg-[#fff7cc]" />
      <div className="relative z-[2] mt-2.5 rounded-3xl bg-white p-[22px] shadow-[0_30px_50px_-24px_rgba(58,49,10,.45)]">
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#ffd9c4] text-lg font-bold text-[#8a3a14]">SM</span>
          <div className="text-right">
            <div className="text-[34px] font-extrabold leading-none tracking-[-0.05em] text-[#3a310a]">92%</div>
            <div className={`${MONO} mt-1 text-[9px] tracking-[0.1em] text-[#8a8794]`}>ROLE MATCH</div>
          </div>
        </div>
        <div className="mt-4 text-xl font-bold tracking-[-0.03em]">Sara Malik</div>
        <div className="mt-0.5 text-xs text-[#8a8794]">Applied for Senior Product Designer</div>
        <div className="mb-[18px] mt-3.5 flex gap-1">
          {[1, 1, 1, 1, 0].map((o, i) => (
            <span key={i} className="h-[5px] flex-1 rounded" style={{ background: o ? "#3a310a" : "#f0eef4" }} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <span className="rounded-full border-[1.5px] border-[#e4e1ea] py-2.5 text-center text-xs font-semibold text-[#55525e]">Decline</span>
          <span className="rounded-full bg-[#1c1b22] py-2.5 text-center text-xs font-semibold text-white">Shortlist</span>
        </div>
      </div>
    </div>
  );
}

export function JobManagementPipelineSection() {
  const [i, setI] = useState(0);
  const f = WF[i];

  return (
    <section className="px-6 pt-24 sm:px-10 lg:px-14 lg:pt-[120px]">
      <div className="mx-auto max-w-[1428px]">
        <div className="mb-14 grid items-end gap-8 lg:grid-cols-2">
          <div>
            <div className={`${MONO} mb-5 text-[11px] tracking-[0.12em] text-[#8b5cf6]`}>● HOW IT FITS INTO YOUR WORKFLOW</div>
            <h2 className="text-[clamp(2.6rem,6.4vw,5.25rem)] font-bold leading-[0.96] tracking-[-0.05em] [text-wrap:balance]">
              Take every job opening from draft to <span className="text-[#8b5cf6]">active hiring.</span>
            </h2>
          </div>
          <p className="max-w-[400px] text-base leading-[1.6] text-[#5c5966] lg:justify-self-end">
            Create and organize roles, publish openings and keep track of the applications they
            attract.
          </p>
        </div>

        <div className="mb-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {WF.map((w, k) => {
            const on = k === i;
            return (
              <button
                key={w.n}
                type="button"
                onClick={() => setI(k)}
                onMouseEnter={() => setI(k)}
                className="flex min-w-0 cursor-pointer flex-col gap-3.5 rounded-3xl px-5 py-[18px] text-left transition-colors"
                style={{ background: on ? w.bg : "#f0eef4" }}
              >
                <span className={`${MONO} flex items-center justify-between gap-2 text-[11px] tracking-[0.08em]`} style={{ color: on ? w.lab : "#8a8794" }}>
                  <span>STEP {w.n}</span>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: on ? w.ink : "#d6d3de" }} />
                </span>
                <span className="text-[clamp(0.875rem,1.5vw,1.125rem)] font-semibold leading-[1.2] tracking-[-0.02em] [overflow-wrap:anywhere]">
                  {w.t}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="relative grid min-h-[520px] gap-[clamp(24px,4vw,48px)] overflow-hidden rounded-[40px] p-[clamp(24px,4vw,48px)] transition-colors duration-500 lg:grid-cols-2"
          style={{ background: f.bg }}
        >
          <span
            className="pointer-events-none absolute -bottom-[12%] -right-[2%] text-[clamp(14rem,34vw,28rem)] font-extrabold leading-[0.8] tracking-[-0.08em]"
            style={{ color: f.ghost }}
          >
            {f.n}
          </span>
          <div className="relative flex min-w-0 flex-col">
            <div className={`${MONO} flex justify-between text-[11px] tracking-[0.1em]`} style={{ color: f.lab }}>
              <span>STEP {f.n}</span>
              <span>{f.n} / 04</span>
            </div>
            <div className="mt-4 flex max-w-[220px] gap-1.5">
              {WF.map((_, k) => (
                <span key={k} className="h-1 flex-1 rounded" style={{ background: f.lab, opacity: k <= i ? 1 : 0.2 }} />
              ))}
            </div>
            <div className="mt-auto pt-12 text-[clamp(2.5rem,5.6vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.05em]" style={{ color: f.ink }}>
              {f.t}
            </div>
            <div className="mt-7 flex gap-2.5">
              <button
                type="button"
                onClick={() => setI((i + 3) % 4)}
                className="h-[52px] w-[52px] cursor-pointer rounded-full border-[1.5px] bg-transparent text-lg"
                style={{ borderColor: f.ink, color: f.ink }}
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => setI((i + 1) % 4)}
                className="h-[52px] w-[52px] cursor-pointer rounded-full bg-[#1c1b22] text-lg text-white"
              >
                →
              </button>
            </div>
          </div>
          <div className="relative min-w-0">{[<S1 key={0} />, <S2 key={1} />, <S3 key={2} />, <S4 key={3} />][i]}</div>
        </div>
      </div>
    </section>
  );
}
