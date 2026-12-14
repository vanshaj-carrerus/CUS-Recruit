"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

import { cssVars, SectionTag } from "./ui";

/* ── Building blocks ──────────────────────────────────────────────── */

function Panel({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-2.5 rounded-2xl bg-white px-4 py-3.5 shadow-[0_10px_24px_rgba(28,26,34,0.08)] ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#8e8a9c]">{children}</span>;
}

function Stat({ value, note, color }: { value: string; note: string; color: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-[28px] font-extrabold leading-none tracking-[-0.04em]">{value}</span>
      <span className="text-[11px] font-bold" style={{ color }}>
        {note}
      </span>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="truncate font-semibold">{label}</span>
      <span className="shrink-0 font-bold text-[#8e8a9c]">{value}</span>
    </div>
  );
}

function Check({ color, done }: { color: string; done: boolean }) {
  return done ? (
    <span
      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-extrabold text-white"
      style={{ background: color }}
    >
      ✓
    </span>
  ) : (
    <span className="h-4 w-4 shrink-0 rounded-full border-[1.5px]" style={{ borderColor: color }} />
  );
}

function Bar({ value, color, track }: { value: number; color: string; track: string }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full" style={{ background: track }}>
      <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
    </div>
  );
}

function Chip({ icon, iconBg, iconFg, title, sub }: { icon: string; iconBg: string; iconFg: string; title: string; sub: string }) {
  return (
    <>
      <span
        className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[9px] text-sm font-extrabold"
        style={{ background: iconBg, color: iconFg }}
      >
        {icon}
      </span>
      <div className="flex min-w-0 flex-col gap-px">
        <span className="truncate text-[13px] font-extrabold">{title}</span>
        <span className="truncate text-[10px] text-[#8e8a9c]">{sub}</span>
      </div>
    </>
  );
}

function ListItem({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-2.5 rounded-[10px] border border-[#f0eef4] px-2.5 py-2">{children}</div>;
}

function BrowserHeader({ color, label, badge }: { color: string; label: string; badge: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-1.5 text-[11px] font-extrabold">
        <span className="h-3 w-3 rounded-[3px]" style={{ background: color }} />
        {label}
      </span>
      <span className="rounded-full bg-[#1c1a22] px-2 py-1 text-[9px] font-bold text-white">{badge}</span>
    </div>
  );
}

function StepItem({ color, done, label, status }: { color: string; done: boolean; label: string; status: string }) {
  const statusColor = status === "Pending" ? "#a4a1ad" : color;
  return (
    <ListItem>
      {done ? (
        <span
          className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-white"
          style={{ background: color }}
        >
          ✓
        </span>
      ) : (
        <span className="h-[18px] w-[18px] shrink-0 rounded-full border-2" style={{ borderColor: statusColor }} />
      )}
      <span className="flex-1 text-[11px] font-bold">{label}</span>
      <span className="text-[9px] font-bold" style={{ color: statusColor }}>
        {status}
      </span>
    </ListItem>
  );
}

/* ── Per-tab content ──────────────────────────────────────────────── */

type Tab = {
  title: string;
  desc: string;
  bg: string;
  dot: string;
  /** Cards in the top-left area (desktop only). */
  cards: ReactNode;
  /** Content of the "browser" panel on the right. */
  browser: ReactNode;
  /** Two floating chips, bottom-right (desktop only). */
  chips: { icon: string; iconBg: string; iconFg: string; title: string; sub: string }[];
  chipsWidth: string;
  chipsReverse?: boolean;
};

const VISIT_BARS = [40, 55, 48, 62, 58, 74, 92];

const TABS: Tab[] = [
  {
    title: "Build Career Sites",
    desc: "Create a compelling career experience that helps candidates discover your company and opportunities.",
    bg: "#a99bf7",
    dot: "#8b5cf6",
    cards: (
      <>
        <Panel className="flex-[1.1_1_0]">
          <Label>Career site visits</Label>
          <Stat value="3.2k" note="+18% this week" color="#6d4fd8" />
          <div className="flex h-12 items-end gap-[5px]">
            {VISIT_BARS.map((h, i) => (
              <span
                key={i}
                className="flex-1 rounded"
                style={{ height: `${h}%`, background: i === VISIT_BARS.length - 1 ? "#6d4fd8" : "#6d4fd840" }}
              />
            ))}
          </div>
          <div className="flex justify-between text-[9px] text-[#8e8a9c]">
            <span>Mon</span>
            <span>Sun</span>
          </div>
        </Panel>
        <Panel className="mt-[34px] flex-[1_1_0]">
          <div className="flex items-center gap-2">
            <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-[#1c1a22] text-[9px] font-extrabold text-white">
              NW
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="text-xs font-extrabold">Northwind Careers</span>
              <span className="text-[10px] text-[#8e8a9c]">12 open roles</span>
            </div>
          </div>
          <Row label="Engineering" value="5" />
          <Row label="Design" value="3" />
          <Row label="Sales" value="4" />
        </Panel>
      </>
    ),
    browser: (
      <>
        <BrowserHeader color="#8b5cf6" label="Site builder" badge="Publish" />
        <span className="text-base font-bold tracking-[-0.02em]">Build Career Sites</span>
        <div className="flex flex-col overflow-hidden rounded-[10px] border border-[#f0eef4]">
          <div className="flex items-center justify-between border-b border-[#f0eef4] px-2.5 py-[7px]">
            <span className="text-[9px] font-extrabold">Northwind</span>
            <div className="flex gap-2.5 text-[8px] font-semibold text-[#8e8a9c]">
              <span>Jobs</span>
              <span>Teams</span>
              <span>Benefits</span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 bg-[#ede6ff] px-3 py-3.5">
            <span className="text-[11px] font-bold">Work with us</span>
            <span className="text-[9px] font-medium text-[#5b4a9e]">Build the future of work with a remote-first team.</span>
            <span className="self-start rounded-full bg-[#8b5cf6] px-2 py-[3px] text-[9px] font-bold text-white">View jobs</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-2">
            {[
              ["Engineering", "5 roles"],
              ["Design", "3 roles"],
              ["Sales", "4 roles"],
            ].map(([t, s]) => (
              <span key={t} className="flex flex-col gap-px rounded-md bg-[#f6f4f9] px-2 py-1.5">
                <span className="text-[9px] font-bold">{t}</span>
                <span className="text-[8px] text-[#8e8a9c]">{s}</span>
              </span>
            ))}
          </div>
        </div>
      </>
    ),
    chips: [
      { icon: "◎", iconBg: "#efe9ff", iconFg: "#6d4fd8", title: "Custom domain", sub: "careers.northwind.com" },
      { icon: "✦", iconBg: "#1c1a22", iconFg: "#fff", title: "12 templates", sub: "Ready to publish" },
    ],
    chipsWidth: "min(48%,440px)",
  },
  {
    title: "Attract Right Candidates",
    desc: "Showcase the right opportunities to the right talent with targeted job experiences.",
    bg: "#ff9c9c",
    dot: "#1c1a22",
    cards: (
      <>
        <Panel className="flex-[1.3_1_0]">
          <Label>Top applicant sources</Label>
          {[
            ["LinkedIn", 42, 84],
            ["Indeed", 28, 56],
            ["Referrals", 18, 36],
            ["Careers page", 12, 24],
          ].map(([name, pct, w]) => (
            <div key={name} className="flex flex-col gap-[5px]">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-semibold">{name}</span>
                <span className="font-bold">{pct}%</span>
              </div>
              <Bar value={w as number} color="#1c1a22" track="#f3eef0" />
            </div>
          ))}
        </Panel>
        <div className="flex min-w-0 flex-[1_1_0] flex-col gap-3">
          <Panel>
            <Label>New applicants</Label>
            <Stat value="+128" note="this week" color="#e0702d" />
          </Panel>
          <Panel>
            <Label>Quality match</Label>
            <Stat value="76%" note="above 80 score" color="#1c1a22" />
          </Panel>
        </div>
      </>
    ),
    browser: (
      <>
        <BrowserHeader color="#8b5cf6" label="Careers" badge="Open roles" />
        <span className="text-base font-bold tracking-[-0.02em]">Attract Right Candidates</span>
        {[
          { role: "Product Designer", meta: "Remote · Full-time · $120–140k", bg: "#a78bfa" },
          { role: "Frontend Engineer", meta: "Berlin · Hybrid · $110–130k", bg: "#a0e8f5" },
          { role: "Talent Partner", meta: "London · On-site · $80–95k", bg: "#ffc59e" },
        ].map((j) => (
          <ListItem key={j.role}>
            <span className="h-[22px] w-[22px] shrink-0 rounded-full" style={{ background: j.bg }} />
            <div className="flex flex-1 flex-col gap-[3px]">
              <span className="text-[11px] font-bold">{j.role}</span>
              <span className="text-[9px] font-medium text-[#8e8a9c]">{j.meta}</span>
            </div>
            <span className="rounded-full border border-[#ddd3fb] px-2 py-[3px] text-[9px] font-bold text-[#8b5cf6]">Apply</span>
          </ListItem>
        ))}
      </>
    ),
    chips: [
      { icon: "⌕", iconBg: "#fff1e8", iconFg: "#e0702d", title: "6 job boards", sub: "Posted in one click" },
      { icon: "★", iconBg: "#1c1a22", iconFg: "#fff", title: "Top match 92%", sub: "Maya Chen" },
    ],
    chipsWidth: "min(40%,360px)",
  },
  {
    title: "Connect With Candidates",
    desc: "Build meaningful relationships through timely communication and personalized interactions.",
    bg: "#f0a6f2",
    dot: "#d77ae0",
    cards: (
      <>
        <div className="flex min-w-0 flex-[1.4_1_0] flex-col gap-2">
          <span className="flex items-center gap-1.5 text-[10px] font-bold">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[8px] font-extrabold text-[#b048b8]">
              PS
            </span>
            Priya Shah · Product Designer
          </span>
          {[
            { me: false, text: "Hi! Is this role open to hybrid work?" },
            { me: true, text: "Yes, 2 days in office. Want to chat Thursday?" },
            { me: false, text: "Thursday 3 PM works for me." },
          ].map((m) => (
            <div
              key={m.text}
              className={`max-w-[82%] px-3 py-[9px] text-xs font-semibold leading-[1.4] shadow-[0_8px_20px_rgba(28,26,34,0.07)] ${m.me ? "self-end rounded-[14px_14px_4px_14px] bg-[#b048b8] text-white" : "self-start rounded-[14px_14px_14px_4px] bg-white"}`}
            >
              {m.text}
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-[1_1_0] flex-col gap-3">
          <Panel>
            <Label>Reply rate</Label>
            <Stat value="94%" note="last 30 days" color="#b048b8" />
          </Panel>
          <Panel>
            <Label>Channels</Label>
            <Row label="Email" value="62%" />
            <Row label="SMS" value="38%" />
          </Panel>
        </div>
      </>
    ),
    browser: (
      <>
        <BrowserHeader color="#d77ae0" label="Messages" badge="Live" />
        <span className="text-base font-bold tracking-[-0.02em]">Connect With Candidates</span>
        <div className="flex flex-col gap-2">
          <div className="flex items-end gap-2">
            <span className="h-[22px] w-[22px] shrink-0 rounded-full bg-[#f0a6f2]" />
            <span className="max-w-[75%] rounded-[10px_10px_10px_2px] bg-[#f6f4f9] px-2.5 py-2 text-[11px] font-medium">
              Hi Priya, are you free for a quick call Thursday?
            </span>
          </div>
          <div className="flex justify-end">
            <span className="max-w-[75%] rounded-[10px_10px_2px_10px] bg-[#1c1a22] px-2.5 py-2 text-[11px] font-medium text-white">
              Yes, 3 PM works for me.
            </span>
          </div>
          <span className="self-end text-[8px] font-semibold text-[#a4a1ad]">Seen · 2:14 PM</span>
          <div className="flex items-center gap-2 rounded-full border border-[#f0eef4] py-1.5 pl-3 pr-1.5">
            <span className="flex-1 text-[10px] text-[#a4a1ad]">Great, I’ll send a calendar invite…</span>
            <span className="rounded-full bg-[#d77ae0] px-2.5 py-1 text-[9px] font-bold text-white">Send</span>
          </div>
        </div>
      </>
    ),
    chips: [
      { icon: "✉", iconBg: "#fde9fb", iconFg: "#b048b8", title: "Email + SMS", sub: "One shared inbox" },
      { icon: "⏱", iconBg: "#1c1a22", iconFg: "#fff", title: "2h avg reply", sub: "Down from 1 day" },
    ],
    chipsWidth: "min(48%,440px)",
  },
  {
    title: "Engage Candidates",
    desc: "Keep candidates informed and engaged throughout the recruitment journey.",
    bg: "#a0e8f5",
    dot: "#2a9ab0",
    cards: (
      <>
        <Panel className="flex-[1.3_1_0]">
          <Label>Candidate journey · Jon Silva</Label>
          <div className="flex flex-col gap-[9px]">
            {[
              ["Applied", "Nov 2", true],
              ["Screening", "Nov 5", true],
              ["Interview", "Nov 12", true],
              ["Offer", "Pending", false],
            ].map(([label, date, done]) => (
              <div key={label as string} className="flex items-center gap-2.5">
                <Check color="#1d8ea3" done={done as boolean} />
                <span className="flex-1 text-xs font-semibold">{label}</span>
                <span className="text-[10px] font-bold" style={{ color: done ? "#1d8ea3" : "#8e8a9c" }}>
                  {date}
                </span>
              </div>
            ))}
          </div>
          <Bar value={75} color="#1d8ea3" track="#e6f6fa" />
        </Panel>
        <Panel className="mt-10 flex-[1_1_0]">
          <Label>Response time</Label>
          <Stat value="2×" note="faster" color="#1d8ea3" />
          <span className="text-[11px] leading-[1.4] text-[#8e8a9c]">Automatic updates sent at every stage</span>
        </Panel>
      </>
    ),
    browser: (
      <>
        <BrowserHeader color="#2a9ab0" label="Candidate updates" badge="Auto" />
        <span className="text-base font-bold tracking-[-0.02em]">Engage Candidates</span>
        <StepItem color="#2a9ab0" done label="Application received" status="Sent" />
        <StepItem color="#2a9ab0" done label="Screening complete" status="Sent" />
        <StepItem color="#2a9ab0" done={false} label="Interview invite" status="Scheduled" />
      </>
    ),
    chips: [
      { icon: "↻", iconBg: "#e6f6fa", iconFg: "#1d8ea3", title: "Auto updates", sub: "At every stage" },
      { icon: "♥", iconBg: "#1c1a22", iconFg: "#fff", title: "4.8 / 5", sub: "Candidate rating" },
    ],
    chipsWidth: "min(42%,380px)",
    chipsReverse: true,
  },
  {
    title: "Onboard New Hires",
    desc: "Give new employees a smooth onboarding experience from offer acceptance to their first day.",
    bg: "#9af7b8",
    dot: "#2a9a55",
    cards: (
      <>
        <Panel className="flex-[1.3_1_0]">
          <div className="flex items-center justify-between">
            <Label>Day one checklist</Label>
            <span className="text-[11px] font-extrabold text-[#2a9a55]">3 / 4</span>
          </div>
          <Bar value={75} color="#2a9a55" track="#e7f8ec" />
          {[
            ["Offer signed", true],
            ["Laptop shipped", true],
            ["Accounts created", true],
            ["Meet your buddy", false],
          ].map(([label, done]) => (
            <div key={label as string} className="flex items-center gap-2.5">
              <Check color="#2a9a55" done={done as boolean} />
              <span className={`text-xs font-semibold ${done ? "" : "text-[#8e8a9c]"}`}>{label}</span>
            </div>
          ))}
        </Panel>
        <div className="flex min-w-0 flex-[1_1_0] flex-col gap-3">
          <Panel>
            <Label>Start date</Label>
            <span className="text-xl font-extrabold tracking-[-0.03em]">Mon, Dec 2</span>
            <span className="text-[11px] text-[#8e8a9c]">Maya Chen · Frontend</span>
          </Panel>
          <Panel>
            <Label>Ready in</Label>
            <Stat value="6" note="days" color="#2a9a55" />
          </Panel>
        </div>
      </>
    ),
    browser: (
      <>
        <BrowserHeader color="#2a9a55" label="Onboarding" badge="Day 1" />
        <span className="text-base font-bold tracking-[-0.02em]">Onboard New Hires</span>
        <div className="flex flex-col gap-[5px]">
          <div className="flex justify-between">
            <span className="text-[11px] font-bold">Progress</span>
            <span className="text-[9px] font-bold text-[#2a9a55]">2 of 4</span>
          </div>
          <Bar value={50} color="#2a9a55" track="#e9e6f0" />
        </div>
        <StepItem color="#2a9a55" done label="Offer signed" status="Done" />
        <StepItem color="#2a9a55" done label="Documents uploaded" status="Done" />
        <StepItem color="#2a9a55" done={false} label="Laptop & accounts" status="Pending" />
      </>
    ),
    chips: [
      { icon: "✓", iconBg: "#e7f8ec", iconFg: "#2a9a55", title: "Docs signed", sub: "E-sign built in" },
      { icon: "☺", iconBg: "#1c1a22", iconFg: "#fff", title: "Buddy assigned", sub: "Week one plan" },
    ],
    chipsWidth: "min(48%,440px)",
    chipsReverse: true,
  },
];

/* ── Section ──────────────────────────────────────────────────────── */

export function CandidateExperience() {
  const [active, setActive] = useState(0);
  const cx = TABS[active];

  return (
    <section className="flex flex-col gap-5 pb-20 sm:pb-[110px]">
      <SectionTag>CANDIDATE EXPERIENCE</SectionTag>
      <div className="flex flex-col items-center gap-3.5 text-center">
        <h2 className="m-0 max-w-[680px] text-[clamp(30px,3.6vw,42px)] font-bold leading-[1.08] tracking-[-0.035em]">
          Candidate Experience. <span className="text-[#8b5cf6]">Make a Great First Impression.</span>
        </h2>
        <span className="max-w-[420px] text-sm text-[#6e6a7c]">
          Create a simple, engaging, and professional experience for every candidate.
        </span>
      </div>

      <div className="rounded-[28px] p-3.5 transition-[background] duration-300" style={{ background: cx.bg }}>
        <div
          key={active}
          className="relative flex w-full flex-col gap-4 overflow-hidden rounded-[20px] md:block md:h-[clamp(480px,42vw,520px)]"
        >
          {/* Top-left cards (desktop) */}
          <div className="absolute bottom-[180px] left-6 right-[calc(min(48%,440px)_+_48px)] top-6 hidden items-start gap-3 md:flex">
            {cx.cards}
          </div>

          {/* Browser panel */}
          <div className="order-1 flex flex-col overflow-hidden rounded-[14px] bg-white shadow-[0_18px_40px_rgba(28,26,34,0.14)] md:absolute md:right-6 md:top-6 md:max-h-[calc(100%_-_48px)] md:w-[min(48%,440px)]">
            <div className="flex gap-[5px] border-b border-[#f0eef4] px-3 py-2.5">
              <span className="h-2 w-2 rounded-full bg-[#ff9c9c]" />
              <span className="h-2 w-2 rounded-full bg-[#fff0a0]" />
              <span className="h-2 w-2 rounded-full bg-[#9af7b8]" />
            </div>
            <div className="flex flex-col gap-3 p-4">{cx.browser}</div>
          </div>

          {/* Floating chips (desktop) */}
          <div
            className={`absolute bottom-6 right-6 z-[1] hidden gap-2.5 md:flex ${cx.chipsReverse ? "flex-row-reverse" : ""}`}
            style={{ width: cx.chipsWidth }}
          >
            {cx.chips.map((c, i) => (
              <div
                key={c.title}
                className="home-float flex min-w-0 flex-1 items-center gap-2.5 rounded-[14px] bg-white px-3.5 py-3 shadow-[0_12px_26px_rgba(28,26,34,0.12)]"
                style={cssVars({ "--dur": i ? "4s" : "3.6s", "--delay": i ? "0.5s" : "0s" })}
              >
                <Chip {...c} />
              </div>
            ))}
          </div>

          {/* Caption */}
          <div className="order-2 flex flex-col items-start gap-2.5 px-1 pb-1 md:absolute md:bottom-5 md:left-5 md:right-[calc(min(48%,440px)_+_48px)] md:p-0">
            <div className="flex items-baseline gap-2">
              <span className="home-mono text-[11px]">{String(active + 1).padStart(2, "0")}</span>
              <span className="text-[clamp(28px,3.4vw,40px)] font-bold tracking-[-0.035em] text-white">{cx.title}</span>
            </div>
            <span className="max-w-[520px] rounded-[10px] bg-white px-3 py-2 text-[13px] font-medium">{cx.desc}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2 md:grid-cols-3 lg:flex lg:flex-wrap" role="tablist" aria-label="Candidate experience">
        {TABS.map((c, i) => {
          const on = i === active;
          return (
            <button
              key={c.title}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setActive(i)}
              className="flex cursor-pointer items-center gap-2.5 rounded-full border-[1.5px] px-4 py-[13px] text-left text-[13px] font-semibold transition-colors lg:flex-auto lg:whitespace-nowrap"
              style={{ background: on ? c.bg : "#fff", borderColor: on ? c.bg : "#e3dafc" }}
            >
              <span className="h-[9px] w-[9px] shrink-0 rounded-full" style={{ background: c.dot }} />
              {c.title}
            </button>
          );
        })}
      </div>
    </section>
  );
}
