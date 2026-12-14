"use client";

import { useState } from "react";

import { MONO } from "@/components/home/landing/product-ui";

const CAPS = [
  { t: "Candidate Profiles", d: "Keep candidate information accessible in one place.", c: "#a99cf0" },
  { t: "Application Pipeline", d: "See candidates across different recruitment stages.", c: "#ff9a9a" },
  { t: "Flexible Views", d: "Use list and board views to organize applications.", c: "#9ef5b0" },
];

const SHADOW = "shadow-[0_16px_40px_rgba(28,26,32,.16)]";

function Av({ t, c, s = 20 }: { t: string; c: string; s?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full border-2 border-white text-[7px] font-bold text-[#1c1a20]"
      style={{ background: c, width: s, height: s }}
    >
      {t}
    </span>
  );
}

function Profile() {
  return (
    <div className="relative w-full max-w-[440px] pb-9 pt-7">
      <div
        className={`absolute -right-1.5 top-0 z-[2] flex items-center gap-2.5 rounded-[14px] bg-[#1c1a20] px-3 py-2.5 text-white ${SHADOW}`}
      >
        <div className="flex w-[30px] flex-col items-center overflow-hidden rounded-[7px] bg-white text-[#1c1a20]">
          <span className={`${MONO} w-full bg-[#8b5cf6] py-px text-center text-[6.5px] font-semibold text-white`}>
            NOV
          </span>
          <span className="py-px text-xs font-extrabold">14</span>
        </div>
        <div className="flex flex-col gap-px">
          <span className="text-[10px] font-bold">Interview</span>
          <span className="text-[9px] text-[#b8b3c2]">Fri · 3:00 PM</span>
        </div>
      </div>
      <div className={`overflow-hidden rounded-[22px] bg-white ${SHADOW}`}>
        <div className="relative h-[54px] bg-[#1c1a20]">
          <span className="absolute left-3.5 top-3 rounded-full bg-[#9ef5b0] px-[9px] py-[3px] text-[9px] font-bold">
            ● Active
          </span>
        </div>
        <div className="flex flex-col gap-3.5 px-[18px] pb-[18px]">
          <div className="relative z-[1] -mt-[26px] flex items-end gap-3">
            <span className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-full border-4 border-white bg-[#8b5cf6] text-[17px] font-extrabold text-white">
              AK
            </span>
            <div className="flex min-w-0 flex-col pb-0.5">
              <span className="text-base font-bold">Aisha Khan</span>
              <span className="text-[11px] text-[#6b6775]">Product Designer · Dubai</span>
            </div>
            <span className="ml-auto whitespace-nowrap pb-1 text-[11px] font-bold">★ 4.8</span>
          </div>
          <div className="flex gap-4 border-b border-[#ece9f2] text-[11px]">
            <span className="border-b-2 border-[#8b5cf6] pb-2 font-bold">Overview</span>
            {["Resume", "Notes", "Activity"].map((x) => (
              <span key={x} className="pb-2 text-[#6b6775]">
                {x}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              ["EXPERIENCE", "6 yrs"],
              ["NOTICE", "30 days"],
              ["SOURCE", "LinkedIn"],
            ].map(([l, v]) => (
              <div key={l} className="flex flex-col gap-0.5 rounded-[10px] bg-[#f7f5fb] p-[9px]">
                <span className={`${MONO} text-[7.5px] text-[#6b6775]`}>{l}</span>
                <span className="text-xs font-bold">{v}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-[7px]">
            {(
              [
                ["Figma", 95],
                ["UX Research", 84],
                ["Prototyping", 78],
              ] as const
            ).map(([l, v]) => (
              <div key={l} className="grid grid-cols-[72px_minmax(0,1fr)_26px] items-center gap-2 text-[10px]">
                <span>{l}</span>
                <div className="h-[5px] rounded-full bg-[#ece6fd]">
                  <div className="h-full rounded-full bg-[#8b5cf6]" style={{ width: `${v}%` }} />
                </div>
                <span className="text-right font-bold">{v}</span>
              </div>
            ))}
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-[#f7f5fb] p-2.5">
            <Av t="TL" c="#ffef9f" s={22} />
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold">
                Team lead <span className="font-normal text-[#6b6775]">· 1h ago</span>
              </span>
              <span className="text-[10px] leading-[1.4] text-[#4a4652]">
                Strong portfolio. Move to design task.
              </span>
            </div>
          </div>
          <div className="flex gap-1.5">
            <span className="flex-1 rounded-full border border-[#ece9f2] py-2 text-center text-[10px] font-semibold">
              resume.pdf ↓
            </span>
            <span className="flex-1 rounded-full bg-[#1c1a20] py-2 text-center text-[10px] font-semibold text-white">
              Schedule interview
            </span>
          </div>
        </div>
      </div>
      <div
        className={`absolute -left-2 bottom-0 z-[2] flex items-center gap-2 rounded-xl bg-[#1c1a20] px-3.5 py-2.5 text-[11px] font-semibold text-white ${SHADOW}`}
      >
        <span className="h-2 w-2 rounded-full bg-[#9ef5b0]" />
        Profile updated
      </div>
    </div>
  );
}

type FunnelRow = {
  n: string;
  p: string;
  w: number;
  bg: string;
  cnt: number;
  fg: string;
  avs: [string, string][];
};

const FUNNEL: FunnelRow[] = [
  { n: "Applied", p: "100%", w: 100, bg: "#1c1a20", cnt: 12, fg: "#fff", avs: [["AK", "#a99cf0"], ["DM", "#ffef9f"], ["+9", "#ece9f2"]] },
  { n: "Screening", p: "58%", w: 62, bg: "#8b5cf6", cnt: 7, fg: "#fff", avs: [["SR", "#9ef5b0"], ["+5", "#ece9f2"]] },
  { n: "Interview", p: "71%", w: 42, bg: "#8b5cf6", cnt: 5, fg: "#fff", avs: [["JL", "#ff9a9a"], ["+3", "#ece9f2"]] },
  { n: "Offer", p: "40%", w: 22, bg: "#9ef5b0", cnt: 2, fg: "#1c1a20", avs: [["OB", "#ff9e6b"]] },
  { n: "Hired", p: "50%", w: 12, bg: "#9ef5b0", cnt: 1, fg: "#1c1a20", avs: [["MN", "#a99cf0"]] },
];

function Pipeline() {
  return (
    <div className="relative w-full max-w-[450px] pb-10 pt-[30px]">
      <div
        className={`absolute -right-1.5 top-0 z-[2] flex flex-col gap-0.5 rounded-[14px] bg-[#1c1a20] px-3.5 py-2.5 text-white ${SHADOW}`}
      >
        <span className={`${MONO} text-[8px] text-[#b8b3c2]`}>AVG. TIME TO HIRE</span>
        <span className="text-lg font-extrabold leading-[1.1]">
          18 days <span className="text-[10px] font-bold text-[#9ef5b0]">↓ 4d</span>
        </span>
      </div>
      <div className={`flex flex-col gap-3 rounded-[22px] bg-white p-[18px] ${SHADOW}`}>
        <div className="flex flex-col gap-0.5">
          <span className="text-[15px] font-bold">Senior Product Designer</span>
          <span className="text-[10px] text-[#6b6775]">Design · Dubai · Opened Oct 28</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            ["TOTAL", "27"],
            ["THIS WEEK", "+8"],
            ["HIRED", "1"],
          ].map(([l, v]) => (
            <div key={l} className="flex flex-col gap-0.5 rounded-[10px] bg-[#f7f5fb] p-[9px]">
              <span className={`${MONO} text-[7.5px] text-[#6b6775]`}>{l}</span>
              <span className="text-[15px] font-extrabold">{v}</span>
            </div>
          ))}
        </div>
        {FUNNEL.map((r) => (
          <div key={r.n} className="grid grid-cols-[70px_minmax(0,1fr)_auto] items-center gap-2.5">
            <div className="flex flex-col gap-px">
              <span className="text-[11px] font-bold">{r.n}</span>
              <span className={`${MONO} text-[8px] text-[#6b6775]`}>{r.p}</span>
            </div>
            <div className="h-[30px] rounded-[9px] bg-[#f3effe]">
              <div
                className="flex h-full items-center justify-end rounded-[9px] pr-2 text-[10px] font-bold"
                style={{ width: `${r.w}%`, background: r.bg, color: r.fg }}
              >
                {r.cnt}
              </div>
            </div>
            <div className="flex pl-1.5">
              {r.avs.map(([t, c]) => (
                <span key={t} className="-ml-1.5">
                  <Av t={t} c={c} />
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div
        className={`absolute -left-2 bottom-0 z-[2] flex items-center gap-2.5 rounded-[14px] bg-[#1c1a20] px-3 py-2.5 text-[11px] text-white ${SHADOW}`}
      >
        <Av t="JL" c="#8b5cf6" s={24} />
        <span>
          James Lee moved to <b>Interview</b>
        </span>
        <span className="text-[10px] text-[#b8b3c2]">2m</span>
      </div>
    </div>
  );
}

type BoardCard = { i: string; c: string; name: string; role: string; meta: string; hot?: boolean };

const BOARD: [string, number, BoardCard[]][] = [
  [
    "Applied",
    12,
    [
      { i: "AK", c: "#a99cf0", name: "Aisha Khan", role: "Product Designer", meta: "2d ago · ★ 4.5" },
      { i: "DM", c: "#ffef9f", name: "Daniel Moore", role: "Frontend Engineer", meta: "3d ago · ★ 4.0" },
    ],
  ],
  [
    "Interview",
    5,
    [{ i: "JL", c: "#ff9a9a", name: "James Lee", role: "Backend Engineer", meta: "Today, 3:00 PM · ★ 4.8", hot: true }],
  ],
  [
    "Offer",
    2,
    [{ i: "OB", c: "#ff9e6b", name: "Omar Bakr", role: "Product Manager", meta: "Sent Nov 10 · ★ 4.6" }],
  ],
];

export function BoardMock({ bg, inner }: { bg: string; inner: string }) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {BOARD.map(([title, n, cards]) => (
        <div key={title} className="flex min-w-0 flex-col gap-1.5 rounded-xl p-1.5" style={{ background: bg }}>
          <div className="flex items-center justify-between px-[3px] py-0.5">
            <span className="text-[11px] font-bold">{title}</span>
            <span className={`${MONO} text-[9px] text-[#6b6775]`}>{n}</span>
          </div>
          {cards.map((k) => (
            <div
              key={k.name}
              className={`flex min-w-0 flex-col gap-1.5 rounded-[9px] p-2 ${
                k.hot ? "-rotate-2 border-[1.5px] border-[#8b5cf6]" : ""
              }`}
              style={{ background: inner }}
            >
              <div className="flex min-w-0 items-center gap-1.5">
                <Av t={k.i} c={k.c} />
                <span className="text-[10px] font-bold leading-[1.2] [overflow-wrap:anywhere]">{k.name}</span>
              </div>
              <span className="text-[9px] leading-[1.3] text-[#6b6775]">{k.role}</span>
              <span className="border-t border-[#ece9f2] pt-[5px] text-[8.5px] text-[#6b6775]">{k.meta}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const LIST = [
  ["Aisha Khan", "Product Designer", "Nov 10", "Applied", "#f3effe", "#6d3fe0"],
  ["James Lee", "Backend Engineer", "Nov 12", "Interview", "#ffe1e1", "#b33a3a"],
  ["Omar Bakr", "Product Manager", "Nov 10", "Offer", "#fff1e6", "#b35a1f"],
];

function Views() {
  return (
    <div className="flex w-full max-w-[460px] flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex gap-1 rounded-full bg-white p-[3px] shadow-[0_6px_18px_rgba(28,26,32,.1)]">
          <span className="px-3.5 py-1.5 text-[11px] text-[#6b6775]">☰ List</span>
          <span className="rounded-full bg-[#8b5cf6] px-3.5 py-1.5 text-[11px] font-semibold text-white">
            ▦ Board
          </span>
        </div>
        <span className={`${MONO} rounded-full bg-white px-2.5 py-[5px] text-[10px]`}>
          19 candidates · 3 stages
        </span>
      </div>
      <div className="rounded-[18px] bg-white p-2.5 shadow-[0_12px_32px_rgba(28,26,32,.12)]">
        <BoardMock bg="#f7f5fb" inner="#fff" />
      </div>
      <div className="flex flex-col rounded-[14px] bg-white px-3 py-1 shadow-[0_6px_18px_rgba(28,26,32,.08)]">
        <div
          className={`${MONO} grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] gap-2 border-b border-[#ece9f2] py-2 text-[9px] tracking-[0.06em] text-[#6b6775]`}
        >
          <span>CANDIDATE</span>
          <span>UPDATED</span>
          <span>STAGE</span>
        </div>
        {LIST.map(([n, r, d, s, bg, fg], i) => (
          <div
            key={n}
            className={`grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] items-center gap-2 py-2 ${
              i < 2 ? "border-b border-[#ece9f2]" : ""
            }`}
          >
            <div className="flex min-w-0 flex-col">
              <span className="text-[11px] font-semibold">{n}</span>
              <span className="text-[9px] text-[#6b6775]">{r}</span>
            </div>
            <span className="text-[10px] text-[#6b6775]">{d}</span>
            <span className="rounded-full px-[9px] py-0.5 text-[10px] font-semibold" style={{ background: bg, color: fg }}>
              {s}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CandidateManagerCapabilitiesSection() {
  const [active, setActive] = useState(1);
  const cap = CAPS[active];

  return (
    <section id="capabilities" className="scroll-mt-24 px-6 py-16 sm:px-10 lg:px-14 lg:py-24">
      <div className="mx-auto grid max-w-[1428px] gap-10 lg:grid-cols-2">
        <div className="flex max-w-[440px] flex-col gap-[22px]">
          <span className={`${MONO} self-start rounded-full bg-[#1c1a20] px-3 py-1.5 text-[11px] tracking-[0.1em] text-white`}>
            KEY CAPABILITIES
          </span>
          <h2 className="text-[clamp(2.1rem,4vw,3rem)] font-bold leading-[1.02] tracking-[-0.04em]">
            Designed to make{" "}
            <span className="text-[#8b5cf6]">candidate management easier.</span>
          </h2>
          <p className="text-sm text-[#6b6775]">Explore what you can do with Candidate Management.</p>
          <div className="mt-3 flex flex-col gap-2.5">
            {CAPS.map((c, i) => {
              const on = i === active;
              return (
                <button
                  key={c.t}
                  type="button"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  className="grid cursor-pointer grid-cols-[36px_1fr] gap-x-2.5 gap-y-1 rounded-[18px] border px-5 py-[18px] text-left"
                  style={{ background: on ? c.c : "#fff", borderColor: on ? c.c : "#e4ddf8" }}
                >
                  <span className={`${MONO} pt-1 text-[11px]`}>0{i + 1}</span>
                  <span className="text-[17px] font-semibold">{c.t}</span>
                  {on && (
                    <>
                      <span />
                      <span className="text-[13px] leading-[1.5] text-[#4a4652]">{c.d}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div
          className="flex min-h-[520px] rounded-[28px] p-3 transition-colors duration-500"
          style={{ background: cap.c }}
        >
          <div className="flex flex-1 items-center justify-center p-[clamp(16px,4vw,40px)] text-[#1c1a20]">
            {active === 0 ? <Profile /> : active === 1 ? <Pipeline /> : <Views />}
          </div>
        </div>
      </div>
    </section>
  );
}
