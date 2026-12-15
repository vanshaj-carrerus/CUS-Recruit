"use client";

import Link from "next/link";
import { useState } from "react";

import { MONO } from "@/components/home/landing/product-ui";

const TABS = [
  {
    title: "Hiring Overview",
    desc: "Monitor active jobs, applications and overall hiring progress.",
  },
  {
    title: "Application Activity",
    desc: "Follow candidate applications and recruitment stage updates.",
  },
  {
    title: "Daily Schedule",
    desc: "Keep upcoming interviews and follow-ups organized.",
  },
  {
    title: "Team Activity",
    desc: "Stay informed about your team's recruitment activity.",
  },
] as const;

function Initial({ t, c }: { t: string; c: string }) {
  return (
    <span
      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold"
      style={{ background: c }}
    >
      {t}
    </span>
  );
}

function Panel({ index }: { index: number }) {
  if (index === 0) {
    const legend = [
      ["Applied", 26, "#8b5cf6"],
      ["Screening", 14, "#ff9a9e"],
      ["Interview", 10, "#9ae8f8"],
      ["Offer", 7, "#9cfcb4"],
    ] as const;
    const depts = [
      ["Engineering", "9 open", 75, "#8b5cf6"],
      ["Design", "6 open", 50, "#ff9a9e"],
      ["Operations", "5 open", 40, "#9ae8f8"],
    ] as const;
    return (
      <>
        <div className="flex justify-between gap-2">
          <span className="whitespace-nowrap text-[13px] font-bold">Pipeline by stage</span>
          <span className="whitespace-nowrap text-[11px] text-[#6b6b73]">57 candidates</span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <div
            className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
            style={{
              background:
                "conic-gradient(#8b5cf6 0 45%, #ff9a9e 45% 70%, #9ae8f8 70% 88%, #9cfcb4 88% 100%)",
            }}
          >
            <div className="flex h-[84px] w-[84px] flex-col items-center justify-center rounded-full bg-white">
              <span className="text-[22px] font-extrabold tracking-[-0.03em]">24</span>
              <span className="text-[9px] text-[#6b6b73]">open roles</span>
            </div>
          </div>
          <div className="flex min-w-[140px] flex-1 flex-col gap-2">
            {legend.map(([l, n, c]) => (
              <div key={l} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: c }} />
                <span className="flex-1 text-xs">{l}</span>
                <span className="text-xs font-bold">{n}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2.5 border-t border-[#f1f1f4] pt-3">
          {depts.map(([l, o, w, c]) => (
            <div key={l} className="flex flex-col gap-[5px]">
              <div className="flex justify-between gap-2">
                <span className="text-xs font-semibold">{l}</span>
                <span className="whitespace-nowrap text-[11px] text-[#6b6b73]">{o}</span>
              </div>
              <div className="h-2 rounded-full bg-[#f1eefc]">
                <div className="h-full rounded-full" style={{ width: `${w}%`, background: c }} />
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  if (index === 1) {
    const cols = [
      {
        name: "Applied",
        count: 26,
        c: "#a3a0f5",
        people: [
          ["SK", "Sara Khan", "Product Designer", "#a3a0f5"],
          ["JL", "Jon Lee", "Data Analyst", "#ffeda0"],
          ["NP", "Nina Park", "QA Engineer", "#ff9466"],
        ],
      },
      {
        name: "Interview",
        count: 10,
        c: "#ff9a9e",
        people: [
          ["AR", "Ali Raza", "Frontend Eng.", "#ff9a9e"],
          ["DB", "Dev Bose", "Backend Eng.", "#9ae8f8"],
        ],
      },
      {
        name: "Offer",
        count: 7,
        c: "#9cfcb4",
        people: [["MO", "Maya Ortiz", "HR Generalist", "#9cfcb4"]],
      },
    ];
    return (
      <>
        <div className="flex justify-between gap-2">
          <span className="whitespace-nowrap text-[13px] font-bold">Candidate board</span>
          <span className="whitespace-nowrap text-[11px] text-[#6b6b73]">Updated 2m ago</span>
        </div>
        <div className="grid flex-1 grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-2">
          {cols.map((col) => (
            <div key={col.name} className="flex min-w-0 flex-col gap-1.5 rounded-[14px] bg-[#f6f6f8] p-2">
              <div className="flex items-center justify-between gap-1 px-0.5 pb-1 pt-0.5">
                <span className="flex items-center gap-1.5 text-[11px] font-bold">
                  <span className="h-2 w-2 rounded-full" style={{ background: col.c }} />
                  {col.name}
                </span>
                <span className="text-[10px] text-[#6b6b73]">{col.count}</span>
              </div>
              {col.people.map(([i, n, r, c]) => (
                <div
                  key={n}
                  className="flex items-center gap-1.5 rounded-[10px] bg-white p-[7px] shadow-[0_2px_6px_rgba(31,31,34,.06)]"
                >
                  <Initial t={i} c={c} />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-[11px] font-semibold">{n}</span>
                    <span className="truncate text-[9px] text-[#6b6b73]">{r}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </>
    );
  }

  if (index === 2) {
    const days = [
      ["Mon", 3],
      ["Tue", 4],
      ["Wed", 5],
      ["Thu", 6],
      ["Fri", 7],
    ] as const;
    const hours = ["09:00", "11:00", "13:00", "15:00", "17:00"];
    const events = [
      ["Interview · Product Designer", "10:00 · Sara Khan", "#e2d9fd", "6%"],
      ["Screening call · Frontend Engineer", "12:30 · Ali Raza", "#ffe1e2", "44%"],
      ["Follow-up · HR Generalist", "15:00 · Maya Ortiz", "#d8f6fc", "72%"],
    ];
    return (
      <>
        <div className="flex justify-between gap-2">
          <span className="whitespace-nowrap text-[13px] font-bold">November</span>
          <span className="whitespace-nowrap text-[11px] text-[#6b6b73]">4 interviews this week</span>
        </div>
        <div className="flex gap-1 rounded-[14px] bg-[#f6f6f8] p-1">
          {days.map(([d, n]) => (
            <div
              key={d}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 ${n === 6 ? "bg-[#8b5cf6] text-white" : "text-[#1f1f22]"}`}
            >
              <span className="text-[10px] opacity-75">{d}</span>
              <span className="text-[15px] font-bold">{n}</span>
            </div>
          ))}
        </div>
        <div className="relative min-h-[200px] flex-1">
          {hours.map((h, k) => (
            <div
              key={h}
              className="absolute left-0 right-0 flex items-center gap-2"
              style={{ top: `${k * 25}%` }}
            >
              <span className="w-11 text-[10px] text-[#9a9aa2]">{h}</span>
              <span className="h-px flex-1 bg-[#f1f1f4]" />
            </div>
          ))}
          {events.map(([t, m, bg, top]) => (
            <div
              key={t}
              className="absolute left-[52px] right-0 flex min-h-11 flex-col justify-center overflow-hidden rounded-[10px] px-2.5 py-1.5"
              style={{ background: bg, top }}
            >
              <span className="truncate text-[11px] font-bold">{t}</span>
              <span className="whitespace-nowrap text-[10px] opacity-75">{m}</span>
            </div>
          ))}
        </div>
      </>
    );
  }

  const team = [
    ["RL", "Rhea Lal", "Recruiter", 80, "#ffeda0"],
    ["HM", "Hamza Mir", "Hiring manager", 55, "#b4a3fb"],
    ["HR", "Hira Rao", "HR lead", 35, "#9ae8f8"],
  ] as const;
  return (
    <>
      <div className="flex justify-between gap-2">
        <span className="whitespace-nowrap text-[13px] font-bold">Hiring team</span>
        <span className="whitespace-nowrap text-[11px] text-[#6b6b73]">4 members online</span>
      </div>
      <div className="flex flex-col gap-3">
        {team.map(([i, n, r, load, c]) => (
          <div key={n} className="grid grid-cols-[32px_minmax(0,1fr)_70px] items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold"
              style={{ background: c }}
            >
              {i}
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-xs font-semibold">{n}</span>
              <span className="text-[10px] text-[#6b6b73]">{r}</span>
            </div>
            <div className="flex flex-col items-end gap-[3px]">
              <span className="text-[10px] text-[#6b6b73]">{load}% load</span>
              <div className="h-1.5 w-full rounded-full bg-[#f1eefc]">
                <div className="h-full rounded-full" style={{ width: `${load}%`, background: c }} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-auto flex flex-col gap-1.5 border-t border-[#f1f1f4] pt-3">
        <div className="max-w-[85%] self-start rounded-[14px_14px_14px_4px] bg-[#f6f6f8] px-3 py-2 text-xs">
          <b>Hamza</b> · Strong portfolio, moving Sara to final round.
        </div>
        <div className="max-w-[85%] self-end rounded-[14px_14px_4px_14px] bg-[#8b5cf6] px-3 py-2 text-xs text-white">
          Scheduled for Thu 10:00 ✓
        </div>
      </div>
    </>
  );
}

export function ProductWorkspaceSection() {
  const [active, setActive] = useState(0);
  const tab = TABS[active];

  return (
    <>
      <section className="px-6 py-16 sm:px-10 lg:px-14 lg:py-24">
        <div className="relative mx-auto flex max-w-[1428px] flex-col gap-10 overflow-hidden rounded-[40px] bg-[#8b5cf6] p-[clamp(1.5rem,4.5vw,4rem)] text-white">
          <div className="absolute -right-[120px] -top-40 h-[480px] w-[480px] rounded-full border-[1.5px] border-white/25" />
          <div className="absolute -right-10 -top-20 h-80 w-80 rounded-full border-[1.5px] border-white/20" />

          <div className="relative grid items-end gap-x-12 gap-y-5 lg:grid-cols-2">
            <div className="flex flex-col items-start gap-5">
              <span
                className={`${MONO} whitespace-nowrap rounded-full bg-[#1f1f22] px-3 py-1.5 text-[11px] tracking-[0.08em] text-white`}
              >
                YOUR HIRING WORKSPACE
              </span>
              <h2 className="text-[clamp(2.125rem,4.6vw,3.75rem)] font-bold leading-none tracking-[-0.04em]">
                Stay on top of every hiring activity.
              </h2>
            </div>
            <p className="max-w-[420px] text-[17px] leading-[1.6]">
              Bring the most important recruitment updates, priorities and team actions into one
              dashboard.
            </p>
          </div>

          <div
            role="tablist"
            className="relative grid grid-cols-2 gap-2 rounded-[28px] bg-[#1f1f22]/20 p-1.5 lg:grid-cols-4 lg:rounded-full"
          >
            {TABS.map((t, k) => {
              const on = k === active;
              return (
                <button
                  key={t.title}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(k)}
                  className="cursor-pointer whitespace-nowrap rounded-full px-[18px] py-3.5 text-[15px] font-bold transition-colors"
                  style={{
                    background: on ? "#fff" : "transparent",
                    color: on ? "#1f1f22" : "#fff",
                  }}
                >
                  {t.title}
                </button>
              );
            })}
          </div>

          <div className="relative grid gap-4 rounded-[32px] bg-[#f4effe] p-[clamp(1rem,2.4vw,1.75rem)] text-[#1f1f22] lg:grid-cols-2">
            <div className="flex flex-col justify-center gap-7 p-[clamp(0.5rem,1.6vw,1.25rem)]">
              <div className="flex flex-col gap-4">
                <span className="self-start rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold text-[#8b5cf6]">
                  ● Live
                </span>
                <div className="text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
                  {tab.title}
                </div>
                <p className="max-w-[400px] text-base leading-[1.6] text-[#55525f]">{tab.desc}</p>
              </div>
            </div>
            <div className="flex min-h-[320px] flex-col gap-3.5 overflow-hidden rounded-3xl bg-white p-5 shadow-[0_30px_60px_rgba(60,30,140,.25)] lg:h-[380px]">
              <Panel index={active} />
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 pb-8 sm:px-10 lg:px-14">
        <div className="mx-auto flex max-w-[1428px] flex-wrap items-center justify-between gap-8 rounded-[36px] bg-[#8b5cf6] p-[clamp(2rem,5vw,4rem)] text-white">
          <div className="flex max-w-[640px] flex-col gap-4">
            <div className="text-xs font-bold tracking-[0.06em]">CUS RECRUIT DASHBOARD</div>
            <h2 className="text-[clamp(2rem,4.4vw,3.25rem)] font-bold leading-[1.02] tracking-[-0.04em] [text-wrap:pretty]">
              See your hiring operation in one clear view.
            </h2>
            <p className="text-base leading-[1.55]">
              Explore the CUS Recruit dashboard and see how jobs, candidates and recruitment
              activity come together.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="whitespace-nowrap rounded-full bg-[#1f1f22] px-7 py-4 text-[15px] font-semibold text-white transition hover:opacity-90"
          >
            Explore the dashboard →
          </Link>
        </div>
      </section>

      <section className="px-6 pb-16 sm:px-10 lg:px-14 lg:pb-24">
        <div className="mx-auto flex max-w-[1428px] flex-wrap justify-between gap-4">
          <Link
            href="/product"
            className="rounded-full border-[1.5px] border-[#1f1f22] px-6 py-3.5 text-[15px] font-semibold text-[#1f1f22] transition hover:bg-[#1f1f22] hover:text-white"
          >
            ← Previous feature
          </Link>
          <Link
            href="/product/candidate-manager"
            className="rounded-full border-[1.5px] border-[#1f1f22] px-6 py-3.5 text-[15px] font-semibold text-[#1f1f22] transition hover:bg-[#1f1f22] hover:text-white"
          >
            Next feature →
          </Link>
        </div>
      </section>
    </>
  );
}
