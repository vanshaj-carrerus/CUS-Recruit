"use client";

import Link from "next/link";
import { useState } from "react";

import { MONO } from "@/components/home/landing/product-ui";

const WS = [
  { title: "Create Job Openings", desc: "Set up roles with the information candidates need.", kicker: "NEW OPENING", badge: "Draft" },
  { title: "Published Jobs", desc: "Keep live job listings visible and organized.", kicker: "PUBLISHED", badge: "8 live" },
  { title: "Draft Management", desc: "Return to roles that are still being prepared.", kicker: "DRAFTS", badge: "3 drafts" },
  { title: "Application Tracking", desc: "Review candidate activity for each job opening.", kicker: "APPLICATIONS", badge: "+24 today" },
];

const FIELD = "rounded-xl bg-[#2a2930] px-3.5 py-2.5";
const LAB = `${MONO} text-[9px] tracking-[0.1em] text-[#8e8b98]`;

function Av({ t, bg, fg }: { t: string; bg: string; fg: string }) {
  return (
    <span
      className="-ml-1.5 inline-flex h-[26px] w-[26px] items-center justify-center rounded-full border-2 border-[#2a2930] text-[9px] font-semibold first:ml-0"
      style={{ background: bg, color: fg }}
    >
      {t}
    </span>
  );
}

function Panel({ i }: { i: number }) {
  if (i === 0) {
    return (
      <div className="grid grid-cols-2 gap-2">
        <div className={`${FIELD} col-span-2`}>
          <div className={LAB}>JOB TITLE</div>
          <div className="mt-1 text-[13px] font-semibold">
            Senior Product Designer
            <span className="ml-[3px] inline-block h-3.5 w-0.5 bg-[#a78bfa] align-middle" />
          </div>
        </div>
        <div className={FIELD}>
          <div className={LAB}>DEPARTMENT</div>
          <div className="mt-1 text-[13px] font-semibold">Design</div>
        </div>
        <div className={FIELD}>
          <div className={LAB}>LOCATION</div>
          <div className="mt-1 text-[13px] font-semibold">Remote</div>
        </div>
        <div className="col-span-2 flex flex-wrap gap-1.5 py-1">
          <span className="rounded-full bg-[#8b5cf6] px-3 py-1.5 text-[11px] font-semibold">Full-time</span>
          {["Part-time", "Contract"].map((x) => (
            <span key={x} className="rounded-full border border-[#3a3942] px-3 py-1.5 text-[11px] font-semibold text-[#b4b1be]">
              {x}
            </span>
          ))}
        </div>
        <div className="col-span-2 flex justify-end gap-2">
          <span className="shrink-0 whitespace-nowrap px-3.5 py-2.5 text-xs font-semibold text-[#b4b1be]">Save draft</span>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#1c1b22]">Create job →</span>
        </div>
      </div>
    );
  }
  if (i === 1) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex h-[72px] items-end gap-1.5 border-b border-[#3a3942] px-1 pb-2">
          {[40, 62, 48, 80, 56, 92, 70].map((h, k) => (
            <span key={k} className="flex-1 rounded-t-md rounded-b-sm" style={{ height: `${h}%`, background: k === 5 ? "#a78bfa" : "#3a3942" }} />
          ))}
        </div>
        {[["Senior Product Designer", 84, "#9df5b4", "42 applicants"], ["HR Business Partner", 36, "#a78bfa", "18 applicants"]].map(([t, w, c, a]) => (
          <div key={t as string} className="flex flex-col gap-2.5 rounded-[14px] bg-[#2a2930] px-4 py-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[13px] font-semibold">{t}</span>
              <span className="whitespace-nowrap rounded-full bg-[#dff8e6] px-2 py-[3px] text-[10px] font-semibold text-[#145a2a]">Published</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-1.5 flex-1 overflow-hidden rounded bg-[#3a3942]">
                <span className="block h-full rounded" style={{ width: `${w}%`, background: c as string }} />
              </span>
              <span className="whitespace-nowrap text-[11px] text-[#9a97a4]">{a}</span>
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (i === 2) {
    const d = [
      ["Frontend Engineer", "Edited 1h ago", 75, "#fff0a3", "-rotate-[1.5deg]"],
      ["Data Analyst", "Edited yesterday", 40, "#ff9f6e", "rotate-[1.2deg]"],
      ["Content Strategist", "Edited 3 days ago", 15, "#a99df5", "-rotate-[0.6deg]"],
    ] as const;
    return (
      <div className="flex flex-col gap-2.5 px-2 py-1">
        {d.map(([t, m, p, bg, rot]) => (
          <div key={t} className={`rounded-2xl px-4 py-3.5 text-[#1c1b22] shadow-[0_12px_24px_-12px_rgba(0,0,0,.5)] ${rot}`} style={{ background: bg }}>
            <div className="flex justify-between gap-2">
              <span className="text-[13px] font-bold">{t}</span>
              <span className={`${MONO} text-[10px] opacity-70`}>{p}%</span>
            </div>
            <div className="mb-2.5 mt-0.5 text-[11px] opacity-70">{m}</div>
            <div className="h-[5px] rounded bg-[#1c1b22]/10">
              <div className="h-full rounded bg-[#1c1b22]" style={{ width: `${p}%` }} />
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {[
          ["NEW", "24", "#2a2930", "#9a97a4", "#ff9c9c", [["SM", "#ffd9c4", "#8a3a14"], ["LC", "#d4f8de", "#1d6b35"], ["+9", "#3a3942", "#fff"]]],
          ["REVIEW", "11", "#8b5cf6", "#fff", "#fff0a3", [["JO", "#e1dcff", "#3d3290"], ["AK", "#fff2b8", "#6e5e14"]]],
          ["SHORTLIST", "6", "#2a2930", "#9a97a4", "#9df5b4", [["RP", "#d4f8de", "#1d6b35"]]],
        ].map(([l, n, bg, lc, dot, avs]) => (
          <div key={l as string} className="flex min-w-0 flex-col gap-3 rounded-[14px] p-3" style={{ background: bg as string }}>
            <div className="flex items-center justify-between gap-1">
              <span className={`${MONO} whitespace-nowrap text-[9px] tracking-[0.08em]`} style={{ color: lc as string }}>{l as string}</span>
              <span className="h-2 w-2 rounded-full" style={{ background: dot as string }} />
            </div>
            <span className="text-[28px] font-bold tracking-[-0.04em]">{n as string}</span>
            <div className="flex pl-1.5">
              {(avs as string[][]).map(([t, b, c]) => (
                <Av key={t} t={t} bg={b} fg={c} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-3 rounded-[14px] bg-[#2a2930] px-3.5 py-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#ffd9c4] text-[11px] font-semibold text-[#8a3a14]">SM</span>
        <span className="min-w-0 flex-1 text-xs text-[#b4b1be]"><b className="text-white">Sara Malik</b> moved to Review</span>
        <span className={`${MONO} text-[10px] text-[#8e8b98]`}>2m</span>
      </div>
    </div>
  );
}

export function JobManagementWorkspaceSection() {
  const [i, setI] = useState(2);
  const w = WS[i];

  return (
    <section className="px-6 pt-24 sm:px-10 lg:px-14 lg:pt-[120px]">
      <div className="mx-auto flex max-w-[1428px] flex-col gap-3">
        <div className="overflow-hidden rounded-[40px] bg-[#f4f0ff] text-[#1c1b22]">
          <div className="grid items-end gap-8 px-[clamp(24px,5vw,64px)] pt-[clamp(32px,5vw,64px)] lg:grid-cols-2">
            <div>
              <span className={`${MONO} whitespace-nowrap rounded-full bg-[#1c1b22] px-3 py-1.5 text-[10px] tracking-[0.1em] text-white`}>
                JOB MANAGEMENT
              </span>
              <h2 className="mt-7 text-[clamp(2.75rem,6.8vw,6rem)] font-semibold leading-[0.92] tracking-[-0.06em] [text-wrap:balance]">
                Keep every opening <span className="text-[#8b5cf6]">under control.</span>
              </h2>
            </div>
            <p className="max-w-[380px] text-base leading-[1.6] text-[#5c5966] lg:justify-self-end">
              Manage job details and publishing status while keeping recruitment activity connected
              to each role.
            </p>
          </div>

          <div className="mt-12 bg-[#8b5cf6] px-[clamp(16px,4vw,48px)] pb-[clamp(32px,5vw,56px)] pt-0">
            <div className="mx-auto -mt-8 w-[min(100%,640px)] rounded-[28px] bg-[#1f1e24] p-5 text-white shadow-[0_40px_80px_-30px_rgba(28,27,34,.55)]">
              <div className="mb-6 flex items-center justify-between gap-3">
                <div className="flex gap-1.5">
                  {["#ff9c9c", "#fff0a3", "#9df5b4"].map((c) => (
                    <span key={c} className="h-[9px] w-[9px] rounded-full" style={{ background: c }} />
                  ))}
                </div>
                <div className={`${MONO} flex items-center gap-2.5 whitespace-nowrap text-[11px]`}>
                  <span className="rounded-full bg-white px-2.5 py-[5px] font-semibold text-[#8b5cf6]">● Live</span>
                  <span className="text-[#8e8b98]">0{i + 1} / 04</span>
                </div>
              </div>
              <div className={`${MONO} text-[10px] tracking-[0.12em] text-[#a78bfa]`}>{w.kicker}</div>
              <div className="mb-5 mt-1.5 flex flex-wrap items-end justify-between gap-3">
                <span className="text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-[1.05] tracking-[-0.035em]">{w.title}</span>
                <span className="whitespace-nowrap rounded-full bg-[#a78bfa] px-3 py-1.5 text-[11px] font-semibold text-[#1c1b22]">{w.badge}</span>
              </div>
              <Panel i={i} />
            </div>

            <div className="mt-8 flex flex-col items-center gap-6">
              <div className="grid w-[min(100%,900px)] grid-cols-2 gap-1 rounded-3xl bg-white p-1.5 shadow-[0_30px_60px_-30px_rgba(28,27,34,.5)] sm:grid-cols-4">
                {WS.map((x, k) => {
                  const on = k === i;
                  return (
                    <button
                      key={x.title}
                      type="button"
                      onClick={() => setI(k)}
                      onMouseEnter={() => setI(k)}
                      className="flex min-w-0 cursor-pointer flex-col gap-2.5 rounded-[18px] px-4 py-3.5 text-left transition-colors"
                      style={{ background: on ? "#8b5cf6" : "transparent", color: on ? "#fff" : "#6b6875" }}
                    >
                      <span className={`${MONO} flex justify-between gap-2 text-[11px] opacity-80`}>
                        <span>0{k + 1}</span>
                        <span>→</span>
                      </span>
                      <span className="text-[clamp(0.875rem,1.4vw,1.0625rem)] font-semibold leading-[1.2] tracking-[-0.02em]">{x.title}</span>
                      <span className="h-[3px] rounded" style={{ background: on ? "#fff" : "#eeebff" }} />
                    </button>
                  );
                })}
              </div>
              <div className="max-w-[520px] text-center text-white">
                <div className={`${MONO} mb-2 text-[10px] tracking-[0.14em] text-[#e4dcff]`}>
                  {w.kicker} · 0{i + 1} / 04
                </div>
                <p className="text-[17px] font-medium leading-[1.5]">{w.desc}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-8 rounded-[32px] bg-[#8b5cf6] p-[clamp(28px,5vw,56px)] text-white">
          <div className="max-w-[560px] flex-[1_1_360px]">
            <div className="mb-4 text-[11px] font-bold tracking-[0.04em]">CUS RECRUIT DASHBOARD</div>
            <h2 className="text-[clamp(2.1rem,4.2vw,2.75rem)] font-bold leading-[1.02] tracking-[-0.04em]">
              See your hiring operation in one clear view.
            </h2>
            <p className="mt-4 max-w-[500px] text-sm leading-[1.6] text-[#f1ecff]">
              Explore the CUS Recruit dashboard and see how jobs, candidates and recruitment activity
              come together.
            </p>
          </div>
          <Link href="/dashboard" className="whitespace-nowrap rounded-full bg-[#1c1b22] px-6 py-3.5 text-sm font-semibold text-white">
            Explore the dashboard →
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/product/candidate-manager"
            className="flex items-center justify-between rounded-3xl border border-[#1c1b22] px-7 py-6 text-base font-semibold transition hover:bg-[#1c1b22] hover:text-white"
          >
            <span>←</span>Previous feature
          </Link>
          <Link
            href="/product/recruitment-analytics"
            className="flex items-center justify-between rounded-3xl border border-[#1c1b22] px-7 py-6 text-base font-semibold transition hover:bg-[#1c1b22] hover:text-white"
          >
            Next feature<span>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
