"use client";

import { useState } from "react";

import { MONO } from "@/components/home/landing/product-ui";

const CAPS = [
  { title: "Create Job Openings", desc: "Set up new roles and prepare them for publishing.", panel: "#ff9c9c", inner: "#ff9494", ink: "#7a2626" },
  { title: "Manage Job Listings", desc: "Keep published and draft jobs organized.", panel: "#a99df5", inner: "#a193f2", ink: "#3d3290" },
  { title: "Track Recruitment", desc: "Monitor applications and activity for each role.", panel: "#9df5b4", inner: "#93f0ab", ink: "#1d6b35" },
];

const PILL = "whitespace-nowrap rounded-full px-2.5 py-[5px] text-[11px] font-semibold";

function Create() {
  return (
    <div className="relative w-[min(100%,360px)] self-center pb-5 pt-2">
      <div className="absolute inset-[20px_30px_0_-10px] -rotate-[5deg] rounded-3xl border-2 border-dashed border-[#7a2626] opacity-35" />
      <div className="relative rotate-2 rounded-3xl bg-white p-[22px] shadow-[0_30px_50px_-24px_rgba(122,38,38,.6)]">
        <div className="flex items-center justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff9c9c] text-[22px] font-bold">+</span>
          <span className={`${PILL} bg-[#ffe3e3] text-[#7a2626]`}>New opening</span>
        </div>
        <div className="mb-1 mt-[18px] text-[22px] font-bold leading-[1.1] tracking-[-0.03em]">Senior Product Designer</div>
        <div className="text-xs text-[#8a8794]">Design team · Remote</div>
        <div className="mb-[18px] mt-4 flex flex-wrap gap-1.5">
          <span className={`${PILL} bg-[#ff9c9c]`}>Full-time</span>
          <span className={`${PILL} bg-[#ffe3e3] text-[#7a2626]`}>Senior</span>
          <span className={`${PILL} bg-[#ffe3e3] text-[#7a2626]`}>Remote</span>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#f6e3e3] pt-3.5">
          <span className={`${MONO} whitespace-nowrap text-[11px] text-[#9a97a4]`}>$90k – $120k</span>
          <span className="whitespace-nowrap rounded-full bg-[#ff9c9c] px-3.5 py-2 text-xs font-semibold">Publish →</span>
        </div>
      </div>
    </div>
  );
}

function Listings() {
  const cards = [
    ["42 APPLICANTS", "Product Designer", true, "#fff", "Active"],
    ["27 APPLICANTS", "Frontend Engineer", true, "#e4deff", "Active"],
    ["09 APPLICANTS", "Data Analyst", false, "#e4deff", "Paused"],
    ["18 APPLICANTS", "HR Business Partner", true, "#fff", "Active"],
  ] as const;
  return (
    <div className="grid w-[min(100%,380px)] grid-cols-2 gap-2.5 self-center">
      {cards.map(([a, t, on, bg, st]) => (
        <div
          key={t}
          className="flex min-w-0 flex-col gap-[18px] rounded-[20px] p-4 shadow-[0_16px_30px_-20px_rgba(61,50,144,.5)]"
          style={{ background: bg }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className={`${MONO} text-[10px] text-[#3d3290]`}>{a}</span>
            <span
              className="relative h-5 w-[34px] shrink-0 rounded-full"
              style={{ background: on ? "#8b5cf6" : "#d6d0f5" }}
            >
              <span
                className="absolute top-[3px] h-3.5 w-3.5 rounded-full bg-white"
                style={on ? { right: 3 } : { left: 3 }}
              />
            </span>
          </div>
          <span className="text-[15px] font-bold leading-[1.2] tracking-[-0.02em]">{t}</span>
          <span className="text-[10px] font-semibold" style={{ color: on ? "#145a2a" : "#3d3290" }}>
            {on ? "●" : "○"} {st}
          </span>
        </div>
      ))}
    </div>
  );
}

function Track() {
  const bars = [
    ["124", "APPLIED", "100%", "#1d6b35", "#fff"],
    ["48", "SCREENED", "72%", "#8b5cf6", "#fff"],
    ["18", "INTERVIEW", "50%", "#fff", "#1c1b22"],
    ["4", "OFFER", "32%", "#d4f8de", "#1c1b22"],
  ];
  return (
    <div className="grid w-[min(100%,380px)] grid-cols-[auto_minmax(0,1fr)] items-center gap-5 self-center">
      <div
        className="flex h-[120px] w-[120px] items-center justify-center rounded-full"
        style={{ background: "conic-gradient(#1d6b35 0 38%, #8b5cf6 38% 62%, #fff 62% 100%)" }}
      >
        <div className="flex h-[84px] w-[84px] flex-col items-center justify-center rounded-full bg-[#93f0ab]">
          <span className="text-2xl font-extrabold tracking-[-0.04em]">124</span>
          <span className={`${MONO} text-[9px] text-[#1d6b35]`}>APPLIED</span>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        {bars.map(([n, l, w, bg, fg]) => (
          <div key={l} className="flex items-center gap-3">
            <span
              className="min-w-16 rounded-xl px-3 py-2.5 text-xl font-bold tracking-[-0.03em]"
              style={{ width: w, background: bg, color: fg }}
            >
              {n}
            </span>
            <span className={`${MONO} whitespace-nowrap text-[10px] tracking-[0.08em] text-[#1d6b35]`}>{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function JobManagementCapabilitiesSection() {
  const [active, setActive] = useState(1);
  const cap = CAPS[active];

  return (
    <section id="capabilities" className="scroll-mt-24 px-6 pt-24 sm:px-10 lg:px-14 lg:pt-[120px]">
      <div className="mx-auto grid max-w-[1428px] items-stretch gap-12 lg:grid-cols-2">
        <div className="flex flex-col">
          <span className={`${MONO} self-start whitespace-nowrap rounded-full bg-[#1c1b22] px-2.5 py-[5px] text-[10px] tracking-[0.1em] text-white`}>
            KEY CAPABILITIES
          </span>
          <h2 className="mb-3 mt-5 text-[clamp(2.1rem,4.4vw,3rem)] font-bold leading-[1.05] tracking-[-0.035em]">
            Designed to make <span className="text-[#8b5cf6]">job management simpler.</span>
          </h2>
          <p className="mb-9 text-sm text-[#5c5966]">Explore what you can do with Job Management.</p>
          <div className="mt-auto flex flex-col gap-2.5">
            {CAPS.map((c, i) => {
              const on = i === active;
              return (
                <button
                  key={c.title}
                  type="button"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  className="grid cursor-pointer grid-cols-[40px_1fr] gap-x-2 gap-y-1 rounded-[20px] border px-[22px] py-5 text-left"
                  style={{ background: on ? c.panel : "#fff", borderColor: on ? c.panel : "#e4dcfb" }}
                >
                  <span className={`${MONO} pt-1 text-xs`} style={{ color: on ? c.ink : "#8b5cf6" }}>
                    0{i + 1}
                  </span>
                  <span className="text-lg font-semibold">{c.title}</span>
                  {on && (
                    <>
                      <span />
                      <span className="text-[13px] text-[#5c5966]">{c.desc}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div
          className="flex min-h-[460px] rounded-[32px] p-3.5 transition-colors duration-500"
          style={{ background: cap.panel }}
        >
          <div
            className="relative flex flex-1 flex-col justify-between gap-6 overflow-hidden rounded-[22px] p-6 transition-colors duration-500"
            style={{ background: cap.inner }}
          >
            <div className={`${MONO} flex justify-between text-[11px]`} style={{ color: cap.ink }}>
              <span>0{active + 1} / 03</span>
              <span className="whitespace-nowrap">JOB MANAGEMENT</span>
            </div>
            {active === 0 ? <Create /> : active === 1 ? <Listings /> : <Track />}
            <div className="text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.035em] text-[#1c1b22]">{cap.title}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
