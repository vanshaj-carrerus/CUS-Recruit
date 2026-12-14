"use client";

import {
  ArrowUpDown,
  Briefcase,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Download,
  ExternalLink,
  Filter,
  Globe,
  MapPin,
  Plus,
  Rocket,
  Search,
  Sparkles,
  TrendingUp,
  Upload,
  Video,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { AGENT_MESSAGES, CANDIDATES, JOBS, ROLE_STYLE, STAGE_STYLE, TEAM, type Candidate, type Stage } from "./data";
import { Btn, CommandPalette, Dropdown, MeetingBody, MenuItem, ResumeBody, useDemo } from "./demo-ui";

/* Everything here is drawn at a fixed 1280×818 "screen" size and scaled by the parent. */

/* ── Small building blocks ────────────────────────────────────────── */

function Card({ children, className = "", onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  const base = `rounded-[18px] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] ring-1 ring-[#eef0f4] ${className}`;
  if (!onClick) return <div className={base}>{children}</div>;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${base} cursor-pointer text-left transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_12px_24px_rgba(16,24,40,0.08)] hover:ring-[#ddd6fe] active:scale-[0.99]`}
    >
      {children}
    </button>
  );
}

function ViewHeader({ title, subtitle, actions }: { title: string; subtitle: string; actions?: ReactNode }) {
  return (
    <div className="mb-[18px] flex items-end justify-between">
      <div>
        <h2 className="text-[24px] font-bold leading-tight tracking-[-0.03em]">{title}</h2>
        <p className="mt-[4px] text-[12.5px] text-[#667085]">{subtitle}</p>
      </div>
      {actions && <div className="flex items-center gap-[8px]">{actions}</div>}
    </div>
  );
}

function Avatar({ initials, tint, size = 32, soft = true }: { initials: string; tint: string; size?: number; soft?: boolean }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-bold"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.34),
        background: soft ? `${tint}1f` : tint,
        color: soft ? tint : "#fff",
      }}
    >
      {initials}
    </span>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return <span className="rounded-[6px] bg-[#f2f4f7] px-[8px] py-[3px] text-[10px] font-medium text-[#475467]">{children}</span>;
}

function StagePill({ stage }: { stage: Stage }) {
  const s = STAGE_STYLE[stage];
  return (
    <span className="rounded-full px-[9px] py-[3px] text-[10px] font-semibold" style={{ background: s.bg, color: s.fg }}>
      {stage}
    </span>
  );
}

function SectionLabel({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#344054]">{children}</span>
      {right && <span className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#98a2b3]">{right}</span>}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex cursor-pointer items-center gap-[6px] rounded-full px-[13px] py-[6px] text-[11.5px] font-semibold transition-all duration-150 active:scale-95 ${on ? "bg-[#111827] text-white" : "bg-white text-[#475467] ring-1 ring-[#e4e7ec] hover:bg-[#f9fafb]"}`}
    >
      {children}
    </button>
  );
}

function SmallBtn({ children, onClick, dark = false }: { children: ReactNode; onClick: () => void; dark?: boolean }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`cursor-pointer rounded-[8px] px-[11px] py-[6px] text-[10.5px] font-semibold transition-all duration-150 active:scale-95 ${dark ? "bg-[#111827] text-white hover:bg-[#7c3aed]" : "ring-1 ring-[#e4e7ec] hover:bg-white hover:ring-[#c4b5fd] hover:text-[#7c3aed]"}`}
    >
      {children}
    </button>
  );
}

const ageHours = (s: string) => parseInt(s, 10) * (s.endsWith("w") ? 168 : s.endsWith("d") ? 24 : 1);

/* ── Live bits ────────────────────────────────────────────────────── */

// The dashboard only renders on the client (see tablet-dashboard.tsx), so reading the
// visitor's clock during the first render is safe.
function useGreeting() {
  const [state] = useState(() => {
    const now = new Date();
    const h = now.getHours();
    return {
      greeting: h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening",
      date: now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }),
    };
  });
  return state;
}

/** Counts from 0 up to `to` with an ease-out curve (jumps straight to the value for reduced motion). */
function CountUp({ to, duration = 1400 }: { to: number; duration?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = reduce ? 1 : Math.min(1, (now - start) / duration);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * to));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);
  return <span className="tabular-nums">{n}</span>;
}

function stamp(d: Date) {
  return d.toTimeString().slice(0, 8);
}

function AgentLog() {
  const [lines, setLines] = useState(() => {
    const now = Date.now();
    return AGENT_MESSAGES.slice(0, 5).map((text, i) => ({ id: i, time: stamp(new Date(now - (i + 1) * 47_000)), text }));
  });

  useEffect(() => {
    let n = 5;
    const id = setInterval(() => {
      const text = AGENT_MESSAGES[n % AGENT_MESSAGES.length];
      const line = { id: n, time: stamp(new Date()), text };
      n += 1;
      setLines((ls) => [line, ...ls].slice(0, 5));
    }, 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col gap-[5px] rounded-[12px] bg-[#9a9ea6] p-[12px] font-mono text-[9.5px] leading-[1.35] text-[#f9fafb]">
      {lines.map((l, i) => (
        <div key={l.id} className={`flex gap-[8px] truncate ${i === 0 ? "home-log-in" : ""}`}>
          <span className="shrink-0 text-white/80">[{l.time}]</span>
          <span className="truncate">{l.text}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Dashboard ────────────────────────────────────────────────────── */

const SCHEDULE = [
  { time: "10:00", who: "Aarav Sharma", what: "Technical round", tint: "#8b5cf6" },
  { time: "13:30", who: "Priya Nair", what: "Portfolio review", tint: "#ec4899" },
  { time: "16:00", who: "Karan Mehta", what: "Offer call", tint: "#10b981" },
];

type SortKey = "match" | "newest" | "name";
const SORT_LABEL: Record<SortKey, string> = { match: "High Match", newest: "Newest", name: "Name" };

function MeetingDetails({ s }: { s: (typeof SCHEDULE)[number] }) {
  const { toast, closeModal, modal } = useDemo();
  return (
    <div className="flex flex-col gap-[14px]">
      <div className="flex items-center gap-[12px] rounded-[14px] bg-[#f9fafb] p-[14px]">
        <span className="h-[44px] w-[4px] rounded-full" style={{ background: s.tint }} />
        <div>
          <div className="text-[13px] font-bold">{s.what}</div>
          <div className="text-[11px] text-[#667085]">
            Today · {s.time} · 45 min · Google Meet
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-[8px]">
        <Btn
          variant="light"
          onClick={() => modal({ title: "Reschedule", subtitle: `With ${s.who}`, body: <MeetingBody who={s.who} /> })}
        >
          Reschedule
        </Btn>
        <Btn
          variant="purple"
          onClick={() => {
            closeModal();
            toast("Joining video call…");
          }}
        >
          <Video size={13} /> Join call
        </Btn>
      </div>
    </div>
  );
}

function BoostBody() {
  const { toast, closeModal } = useDemo();
  const boards = ["LinkedIn", "Indeed", "Naukri", "Glassdoor", "AngelList", "Instahyre"];
  const [on, setOn] = useState<string[]>(["LinkedIn", "Indeed", "Naukri"]);
  return (
    <div className="flex flex-col gap-[14px]">
      <div className="grid grid-cols-3 gap-[8px]">
        {boards.map((b) => {
          const active = on.includes(b);
          return (
            <button
              key={b}
              type="button"
              onClick={() => setOn((o) => (active ? o.filter((x) => x !== b) : [...o, b]))}
              className={`flex cursor-pointer items-center justify-between rounded-[10px] px-[12px] py-[10px] text-[11.5px] font-semibold ring-1 transition ${active ? "bg-[#f5f3ff] text-[#7c3aed] ring-[#c4b5fd]" : "text-[#475467] ring-[#e4e7ec] hover:bg-[#f9fafb]"}`}
            >
              {b}
              {active && <Check size={13} />}
            </button>
          );
        })}
      </div>
      <div className="rounded-[12px] bg-[#f9fafb] px-[12px] py-[10px] text-[11px] text-[#475467]">
        Estimated reach: <b className="text-[#111827]">{(on.length * 4200).toLocaleString("en-US")}</b> candidates this week
      </div>
      <div className="flex justify-end gap-[8px]">
        <Btn variant="light" onClick={closeModal}>
          Cancel
        </Btn>
        <Btn
          variant="purple"
          onClick={() => {
            closeModal();
            toast(`6 roles boosted on ${on.length} job boards 🚀`);
          }}
        >
          <Rocket size={13} /> Boost now
        </Btn>
      </div>
    </div>
  );
}

export function DashboardView() {
  const { greeting, date } = useGreeting();
  const { candidate, modal, go } = useDemo();
  const [sort, setSort] = useState<SortKey>("match");
  const [stage, setStage] = useState<Stage | "All">("All");

  const feed = useMemo(() => {
    const list = CANDIDATES.filter((c) => stage === "All" || c.stage === stage);
    const sorted = [...list].sort((a, b) =>
      sort === "match" ? b.match - a.match : sort === "newest" ? ageHours(a.applied) - ageHours(b.applied) : a.name.localeCompare(b.name),
    );
    return sorted.slice(0, 5);
  }, [sort, stage]);

  const stats = [
    { label: "Total active jobs", value: 6, chip: "Published roles", chipBg: "#ecfdf3", chipFg: "#027a48", dot: "#12b76a", onClick: () => go("career") },
    { label: "Active applications", value: 48, chip: "3 pending AI audit", chipBg: "#f4ebff", chipFg: "#7f56d9", dot: "#8b5cf6", onClick: () => go("applications") },
    {
      label: "Upcoming interviews",
      value: 9,
      chip: "Next 48h",
      chipBg: "#f2f4f7",
      chipFg: "#475467",
      dot: "#98a2b3",
      onClick: () => modal({ title: "Schedule a meeting", subtitle: "Pick a slot — invites go out automatically", body: <MeetingBody /> }),
    },
    { label: "Avg time-to-hire", value: 21, unit: "days", chip: "(Benchmark: 28)", chipBg: "transparent", chipFg: "#475467", dot: "#f79009", onClick: () => go("analytics") },
  ];

  return (
    <div className="flex flex-col">
      <Card className="flex items-start justify-between rounded-[20px] px-[28px] py-[24px]">
        <div>
          <h2 className="text-[28px] font-bold tracking-[-0.035em]">
            {greeting}, Yash <span className="inline-block origin-[70%_70%] animate-[home-wave_2.4s_ease-in-out_infinite]">👋</span>
          </h2>
          <p className="mt-[4px] text-[12.5px] font-medium text-[#475467]">Here&apos;s what&apos;s happening with your hiring today.</p>
          <p className="mt-[3px] text-[10.5px] text-[#98a2b3]">{date}</p>
        </div>
        <button
          type="button"
          onClick={() => candidate(CANDIDATES[2])}
          className="relative flex h-[32px] cursor-pointer items-center rounded-full bg-[#111827] px-[16px] text-[11px] font-semibold text-white transition hover:bg-[#7c3aed] active:scale-95"
        >
          Review candidate
          <span className="absolute -right-[4px] -top-[7px] flex h-[16px] w-[16px] items-center justify-center rounded-full border-[1.5px] border-[#111827] bg-white text-[9px] font-bold text-[#111827]">
            3
          </span>
        </button>
      </Card>

      <div className="mt-[16px] grid grid-cols-4 gap-[14px]">
        {stats.map((s) => (
          <Card key={s.label} onClick={s.onClick} className="flex h-[124px] flex-col justify-between p-[18px]">
            <div className="flex w-full items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#98a2b3]">{s.label}</span>
              <span className="h-[7px] w-[7px] rounded-full" style={{ background: s.dot }} />
            </div>
            <div className="text-[30px] font-bold leading-none tracking-[-0.03em]">
              <CountUp to={s.value} />
              {s.unit && <span className="ml-[5px] text-[13px] font-semibold text-[#667085]">{s.unit}</span>}
            </div>
            <span
              className="self-start rounded-[6px] px-[8px] py-[3px] text-[10.5px] font-medium"
              style={{ background: s.chipBg, color: s.chipFg, padding: s.chipBg === "transparent" ? 0 : undefined }}
            >
              {s.chip}
            </span>
          </Card>
        ))}
      </div>

      <div className="mt-[22px] grid grid-cols-[1fr_318px] gap-[18px]">
        <Card className="rounded-[20px] px-[24px] pb-[10px] pt-[18px]">
          <div className="mb-[8px] flex items-center justify-between">
            <span className="text-[20px] font-bold tracking-[-0.03em]">Application Feed</span>
            <div className="flex items-center gap-[8px] text-[11px] font-semibold">
              <Dropdown
                width={170}
                button={(open) => (
                  <span className={`flex items-center gap-[5px] rounded-full px-[12px] py-[6px] transition ${open ? "bg-[#ede9fe] text-[#7c3aed]" : "bg-[#f2f4f7] hover:bg-[#e4e7ec]"}`}>
                    <ArrowUpDown size={12} /> Sort: {SORT_LABEL[sort]}
                  </span>
                )}
              >
                {(close) =>
                  (Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
                    <MenuItem
                      key={k}
                      active={k === sort}
                      onClick={() => {
                        setSort(k);
                        close();
                      }}
                    >
                      {SORT_LABEL[k]}
                    </MenuItem>
                  ))
                }
              </Dropdown>
              <Dropdown
                width={160}
                button={(open) => (
                  <span className={`flex items-center gap-[5px] rounded-full px-[10px] py-[6px] transition ${open || stage !== "All" ? "bg-[#ede9fe] text-[#7c3aed]" : "hover:bg-[#f2f4f7]"}`}>
                    <Filter size={12} /> {stage === "All" ? "Filter" : stage}
                  </span>
                )}
              >
                {(close) =>
                  (["All", "New", "Screening", "Interview", "Offer"] as const).map((k) => (
                    <MenuItem
                      key={k}
                      active={k === stage}
                      onClick={() => {
                        setStage(k);
                        close();
                      }}
                    >
                      {k === "All" ? "All stages" : k}
                    </MenuItem>
                  ))
                }
              </Dropdown>
            </div>
          </div>
          {feed.map((c) => {
            const high = c.match >= 80;
            return (
              <div
                key={c.name}
                role="button"
                tabIndex={0}
                onClick={() => candidate(c)}
                onKeyDown={(e) => e.key === "Enter" && candidate(c)}
                className="home-log-in -mx-[10px] flex cursor-pointer items-center gap-[14px] rounded-[12px] px-[10px] py-[9px] transition-colors hover:bg-[#f9fafb]"
              >
                <Avatar initials={c.initials} tint={high ? "#8b5cf6" : "#475467"} size={34} />
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-bold leading-tight">{c.name}</div>
                  <div className="mt-[1px] flex items-center gap-[6px] text-[11px] text-[#667085]">
                    {c.role} — Applied
                    <span className="rounded-[4px] px-[4px] text-[9px] ring-1 ring-[#e4e7ec]">{c.applied}</span>
                  </div>
                  <div className="mt-[5px] flex gap-[6px]">
                    {c.tags.map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-[14px] font-bold ${high ? "text-[#8b5cf6]" : "text-[#98a2b3]"}`}>{c.match}%</div>
                  <div className="text-[7.5px] font-semibold tracking-[0.08em] text-[#98a2b3]">MATCH SCORE</div>
                </div>
                <SmallBtn dark onClick={() => candidate(c)}>
                  Details
                </SmallBtn>
                <SmallBtn onClick={() => modal({ title: "Resume", subtitle: `${c.name} · ${c.role}`, body: <ResumeBody c={c} />, width: 460 })}>
                  Resume
                </SmallBtn>
              </div>
            );
          })}
          {feed.length === 0 && <div className="py-[40px] text-center text-[12px] text-[#98a2b3]">No applications in this stage yet.</div>}
        </Card>

        <div className="flex flex-col gap-[16px]">
          <Card className="rounded-[20px] p-[18px]">
            <SectionLabel right="Today">Daily schedule</SectionLabel>
            <div className="mt-[12px] flex flex-col gap-[8px]">
              {SCHEDULE.map((s) => (
                <button
                  key={s.time}
                  type="button"
                  onClick={() => modal({ title: s.who, subtitle: s.what, body: <MeetingDetails s={s} />, width: 400 })}
                  className="flex cursor-pointer items-center gap-[10px] rounded-[10px] bg-[#f9fafb] px-[10px] py-[8px] text-left transition hover:translate-x-[2px] hover:bg-[#f5f3ff]"
                >
                  <span className="w-[34px] font-mono text-[10px] text-[#667085]">{s.time}</span>
                  <span className="h-[26px] w-[3px] rounded-full" style={{ background: s.tint }} />
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-bold">{s.who}</div>
                    <div className="text-[9.5px] text-[#667085]">{s.what}</div>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <div className="rounded-[20px] bg-[#e4e6ea] p-[14px]">
            <div className="mb-[10px] flex items-center gap-[8px] font-mono text-[10px] font-bold tracking-[0.1em] text-[#344054]">
              <span className="relative flex h-[7px] w-[7px]">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#12b76a] opacity-60" />
                <span className="relative inline-flex h-[7px] w-[7px] rounded-full bg-[#12b76a]" />
              </span>
              AGENT ENGINE STATUS
            </div>
            <AgentLog />
          </div>

          <button
            type="button"
            onClick={() => modal({ title: "Boost active roles", subtitle: "Promote your 6 open roles on top job boards", body: <BoostBody />, width: 460 })}
            className="cursor-pointer rounded-[20px] bg-[#8b5cf6] px-[18px] py-[14px] text-left text-white transition hover:bg-[#7c3aed] active:scale-[0.98]"
          >
            <div className="flex items-center gap-[8px] text-[15px] font-bold">
              <Rocket size={15} /> Boost Active Roles
            </div>
            <div className="mt-[2px] text-[10.5px] text-white/80">Promote your 6 open roles across 12 job boards.</div>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Applications ─────────────────────────────────────────────────── */

export function ApplicationsView() {
  const { candidate, toast } = useDemo();
  const [tab, setTab] = useState<Stage | "All">("All");
  const [minMatch, setMinMatch] = useState(0);
  const tabs: (Stage | "All")[] = ["All", "New", "Screening", "Interview", "Offer", "Hired"];
  const count = (t: Stage | "All") => (t === "All" ? CANDIDATES.length : CANDIDATES.filter((c) => c.stage === t).length);
  const rows = CANDIDATES.filter((c) => (tab === "All" || c.stage === tab) && c.match >= minMatch);

  return (
    <div>
      <ViewHeader
        title="Applications"
        subtitle="48 candidates across 6 open roles"
        actions={
          <>
            <Dropdown
              width={180}
              button={(open) => (
                <span className={`flex items-center gap-[6px] rounded-full px-[15px] py-[8px] text-[11.5px] font-semibold ring-1 transition ${open || minMatch ? "bg-[#f5f3ff] text-[#7c3aed] ring-[#c4b5fd]" : "bg-white text-[#344054] ring-[#e4e7ec] hover:bg-[#f9fafb]"}`}>
                  <Filter size={13} /> {minMatch ? `Match ≥ ${minMatch}%` : "Filters"}
                </span>
              )}
            >
              {(close) =>
                [0, 70, 80, 90].map((m) => (
                  <MenuItem
                    key={m}
                    active={m === minMatch}
                    onClick={() => {
                      setMinMatch(m);
                      close();
                    }}
                  >
                    {m ? `Match ≥ ${m}%` : "Any match score"}
                  </MenuItem>
                ))
              }
            </Dropdown>
            <Dropdown
              width={190}
              button={() => (
                <span className="flex items-center gap-[6px] rounded-full bg-[#111827] px-[15px] py-[8px] text-[11.5px] font-semibold text-white transition hover:bg-black">
                  Bulk actions <ChevronDown size={13} />
                </span>
              )}
            >
              {(close) =>
                [
                  ["Move to next stage", `${rows.length} candidates moved forward`],
                  ["Send email", `Email sent to ${rows.length} candidates`],
                  ["Export CSV", "Applications exported to CSV"],
                ].map(([label, msg]) => (
                  <MenuItem
                    key={label}
                    onClick={() => {
                      close();
                      toast(msg);
                    }}
                  >
                    {label}
                  </MenuItem>
                ))
              }
            </Dropdown>
          </>
        }
      />
      <div className="mb-[14px] flex gap-[6px]">
        {tabs.map((t) => (
          <Chip key={t} on={t === tab} onClick={() => setTab(t)}>
            {t}
            <span className={`text-[10px] ${t === tab ? "text-white/70" : "text-[#98a2b3]"}`}>{count(t)}</span>
          </Chip>
        ))}
      </div>
      <Card className="overflow-hidden">
        <div className="grid grid-cols-[2.2fr_1.6fr_1fr_1.4fr_0.7fr_0.6fr] border-b border-[#f2f4f7] bg-[#fcfcfd] px-[20px] py-[11px] text-[10px] font-semibold uppercase tracking-[0.06em] text-[#98a2b3]">
          <span>Candidate</span>
          <span>Role</span>
          <span>Stage</span>
          <span>Match</span>
          <span>Applied</span>
          <span />
        </div>
        {rows.map((c) => (
          <div
            key={`${tab}-${minMatch}-${c.name}`}
            role="button"
            tabIndex={0}
            onClick={() => candidate(c)}
            onKeyDown={(e) => e.key === "Enter" && candidate(c)}
            className="home-log-in grid cursor-pointer grid-cols-[2.2fr_1.6fr_1fr_1.4fr_0.7fr_0.6fr] items-center border-b border-[#f2f4f7] px-[20px] py-[10px] text-[12px] transition-colors last:border-0 hover:bg-[#faf8ff]"
          >
            <div className="flex items-center gap-[10px]">
              <Avatar initials={c.initials} tint={c.tint} size={30} />
              <div>
                <div className="font-bold">{c.name}</div>
                <div className="text-[10.5px] text-[#667085]">{c.location}</div>
              </div>
            </div>
            <span className="text-[#344054]">{c.role}</span>
            <span>
              <StagePill stage={c.stage} />
            </span>
            <div className="flex items-center gap-[8px] pr-[20px]">
              <span className="h-[6px] flex-1 overflow-hidden rounded-full bg-[#f2f4f7]">
                <span className="home-grow block h-full rounded-full bg-[#8b5cf6]" style={{ width: `${c.match}%` }} />
              </span>
              <span className="w-[30px] text-[11px] font-bold">{c.match}%</span>
            </div>
            <span className="text-[#667085]">{c.applied} ago</span>
            <span className="justify-self-end">
              <SmallBtn onClick={() => candidate(c)}>View</SmallBtn>
            </span>
          </div>
        ))}
        {rows.length === 0 && <div className="py-[48px] text-center text-[12px] text-[#98a2b3]">No candidates match these filters.</div>}
      </Card>
    </div>
  );
}

/* ── Post a role ──────────────────────────────────────────────────── */

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-[6px]">
      <span className="text-[11px] font-semibold text-[#344054]">{label}</span>
      {children}
    </div>
  );
}

function FakeInput({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-[36px] cursor-text items-center rounded-[10px] bg-white px-[12px] text-[12px] text-[#111827] ring-1 ring-[#e4e7ec] transition hover:ring-[#c4b5fd]">
      {children}
    </span>
  );
}

const SKILL_POOL = ["GraphQL", "Storybook", "Accessibility", "Node.js", "Figma", "Jest"];

function PublishedBody() {
  const { go, closeModal } = useDemo();
  return (
    <div className="flex flex-col items-center gap-[12px] text-center">
      <span className="home-pop-in flex h-[64px] w-[64px] items-center justify-center rounded-full bg-[#ecfdf3] text-[#12b76a]">
        <Check size={32} strokeWidth={3} />
      </span>
      <div className="text-[18px] font-bold tracking-[-0.02em]">Senior Frontend Engineer is live 🎉</div>
      <p className="max-w-[320px] text-[11.5px] leading-[1.55] text-[#667085]">
        Posted to your career site and 12 job boards. We&apos;ll notify you as soon as the first candidates apply.
      </p>
      <div className="mt-[4px] flex gap-[8px]">
        <Btn variant="light" onClick={closeModal}>
          Done
        </Btn>
        <Btn variant="purple" onClick={() => go("career")}>
          View on career site
        </Btn>
      </div>
    </div>
  );
}

export function PostRoleView() {
  const { toast, modal } = useDemo();
  const [type, setType] = useState("Full-time");
  const [skills, setSkills] = useState(["React", "TypeScript", "Next.js", "Tailwind CSS", "Testing"]);
  const nextSkill = SKILL_POOL.find((s) => !skills.includes(s));

  return (
    <div>
      <ViewHeader
        title="Post a new role"
        subtitle="Open a position in minutes — AI drafts the rest."
        actions={
          <>
            <Btn variant="light" onClick={() => toast("Draft saved")}>
              Save draft
            </Btn>
            <Btn onClick={() => modal({ title: "", body: <PublishedBody />, width: 420 })}>Publish role</Btn>
          </>
        }
      />
      <div className="grid grid-cols-[1.35fr_1fr] gap-[18px]">
        <Card className="flex flex-col gap-[14px] p-[22px]">
          <Field label="Job title">
            <FakeInput>Senior Frontend Engineer</FakeInput>
          </Field>
          <div className="grid grid-cols-2 gap-[12px]">
            <Field label="Department">
              <FakeInput>Engineering</FakeInput>
            </Field>
            <Field label="Location">
              <FakeInput>
                <MapPin size={13} className="mr-[6px] text-[#98a2b3]" /> Remote · India
              </FakeInput>
            </Field>
          </div>
          <Field label="Employment type">
            <div className="flex gap-[8px]">
              {["Full-time", "Part-time", "Contract", "Internship"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`cursor-pointer rounded-full px-[13px] py-[7px] text-[11px] font-semibold transition-all active:scale-95 ${t === type ? "bg-[#ede9fe] text-[#7c3aed] ring-1 ring-[#c4b5fd]" : "bg-white text-[#475467] ring-1 ring-[#e4e7ec] hover:bg-[#f9fafb]"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Salary range">
            <FakeInput>₹ 24,00,000 – ₹ 32,00,000 / year</FakeInput>
          </Field>
          <Field label="Description">
            <span className="h-[112px] cursor-text rounded-[10px] bg-white p-[12px] text-[11.5px] leading-[1.55] text-[#475467] ring-1 ring-[#e4e7ec] transition hover:ring-[#c4b5fd]">
              We&apos;re looking for a Senior Frontend Engineer to lead the build of our hiring platform UI. You&apos;ll own
              design-system components, work closely with product and design, and ship features used by thousands of
              recruiters every day.
            </span>
          </Field>
          <Field label="Skills">
            <div className="flex flex-wrap gap-[6px]">
              {skills.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSkills((list) => list.filter((x) => x !== s))}
                  className="home-pop-in cursor-pointer rounded-full bg-[#f2f4f7] px-[10px] py-[5px] text-[11px] font-medium text-[#344054] transition hover:bg-[#fee4e2] hover:text-[#b42318]"
                >
                  {s} ×
                </button>
              ))}
              {nextSkill && (
                <button
                  type="button"
                  onClick={() => setSkills((list) => [...list, nextSkill])}
                  className="cursor-pointer rounded-full border border-dashed border-[#c4b5fd] px-[10px] py-[5px] text-[11px] font-semibold text-[#8b5cf6] transition hover:bg-[#f5f3ff]"
                >
                  + Add skill
                </button>
              )}
            </div>
          </Field>
        </Card>

        <div className="flex flex-col gap-[14px]">
          <div className="rounded-[18px] bg-[#8b5cf6] p-[18px] text-white">
            <div className="flex items-center gap-[8px] text-[13px] font-bold">
              <Sparkles size={15} /> AI job assistant
            </div>
            <p className="mt-[6px] text-[11px] leading-[1.5] text-white/85">
              Generated a description, 5 screening questions and a scorecard from your title.
            </p>
            <div className="mt-[12px] flex flex-col gap-[6px]">
              {["Description drafted", "5 screening questions", "Interview scorecard"].map((t, i) => (
                <span
                  key={t}
                  className="home-log-in flex items-center gap-[8px] rounded-[10px] bg-white/15 px-[10px] py-[7px] text-[11px] font-medium"
                  style={{ animationDelay: `${i * 0.15}s` }}
                >
                  <Check size={13} /> {t}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => toast("AI rewrote the description ✨")}
              className="mt-[12px] w-full cursor-pointer rounded-full bg-white py-[8px] text-[11.5px] font-semibold text-[#7c3aed] transition hover:bg-[#f5f3ff] active:scale-[0.97]"
            >
              Regenerate with AI
            </button>
          </div>
          <Card className="p-[18px]">
            <SectionLabel right="Preview">Job post</SectionLabel>
            <div className="mt-[12px] flex items-center gap-[10px]">
              <span className="flex h-[36px] w-[36px] items-center justify-center rounded-[10px] bg-[#111827] text-white">
                <Briefcase size={16} />
              </span>
              <div>
                <div className="text-[13px] font-bold">Senior Frontend Engineer</div>
                <div key={type} className="home-log-in text-[10.5px] text-[#667085]">
                  Engineering · Remote · {type}
                </div>
              </div>
            </div>
            <div className="mt-[12px] flex flex-wrap gap-[6px]">
              {skills.slice(0, 4).map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>
            <div className="mt-[14px] grid grid-cols-3 gap-[8px] text-center">
              {[
                ["12", "Job boards"],
                ["~40", "Est. applicants"],
                ["18d", "Est. time-to-fill"],
              ].map(([v, l]) => (
                <div key={l} className="rounded-[10px] bg-[#f9fafb] py-[9px]">
                  <div className="text-[15px] font-bold">{v}</div>
                  <div className="text-[9.5px] text-[#667085]">{l}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ── Candidates ───────────────────────────────────────────────────── */

function AddCandidateBody() {
  const { toast, closeModal } = useDemo();
  return (
    <div className="flex flex-col gap-[12px]">
      <div className="grid grid-cols-2 gap-[10px]">
        {[
          ["Full name", "Nisha Reddy"],
          ["Email", "nisha.reddy@mail.com"],
          ["Role", "Frontend Engineer"],
          ["Location", "Bengaluru"],
        ].map(([l, v]) => (
          <div key={l} className="flex flex-col gap-[5px]">
            <span className="text-[10.5px] font-semibold text-[#344054]">{l}</span>
            <span className="flex h-[34px] items-center rounded-[10px] px-[12px] text-[11.5px] ring-1 ring-[#e4e7ec]">{v}</span>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => toast("Resume parsed — 6 skills detected")}
        className="flex cursor-pointer flex-col items-center gap-[6px] rounded-[14px] border-[1.5px] border-dashed border-[#c4b5fd] bg-[#faf8ff] py-[18px] text-[11.5px] text-[#667085] transition hover:bg-[#f5f3ff]"
      >
        <Upload size={18} className="text-[#8b5cf6]" />
        <span>
          <b className="text-[#7c3aed]">Upload resume</b> or drag &amp; drop · PDF, DOCX
        </span>
      </button>
      <div className="flex justify-end gap-[8px]">
        <Btn variant="light" onClick={closeModal}>
          Cancel
        </Btn>
        <Btn
          variant="purple"
          onClick={() => {
            closeModal();
            toast("Nisha Reddy added to your talent pool");
          }}
        >
          Add candidate
        </Btn>
      </div>
    </div>
  );
}

export function CandidatesView() {
  const { candidate, modal } = useDemo();
  return (
    <div>
      <ViewHeader
        title="Candidates"
        subtitle="Your full talent pool — 312 profiles"
        actions={
          <>
            <button
              type="button"
              onClick={() => modal({ title: "Search", body: <CommandPalette />, width: 480 })}
              className="flex h-[34px] w-[220px] cursor-pointer items-center gap-[8px] rounded-full bg-white px-[12px] text-[11px] text-[#98a2b3] ring-1 ring-[#e4e7ec] transition hover:ring-[#c4b5fd]"
            >
              <Search size={13} /> Search by name, skill, role…
            </button>
            <Btn onClick={() => modal({ title: "Add candidate", subtitle: "Add manually or upload a resume", body: <AddCandidateBody />, width: 460 })}>
              <Plus size={13} /> Add candidate
            </Btn>
          </>
        }
      />
      <div className="grid grid-cols-4 gap-[14px]">
        {CANDIDATES.map((c: Candidate) => (
          <Card key={c.name} onClick={() => candidate(c)} className="flex flex-col gap-[10px] p-[16px]">
            <div className="flex w-full items-start justify-between">
              <Avatar initials={c.initials} tint={c.tint} size={40} soft={false} />
              <span
                className="flex h-[38px] w-[38px] items-center justify-center rounded-full text-[10px] font-bold"
                style={{ background: `conic-gradient(#8b5cf6 ${c.match}%, #f2f4f7 0)` }}
              >
                <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-white">{c.match}</span>
              </span>
            </div>
            <div>
              <div className="text-[13px] font-bold">{c.name}</div>
              <div className="text-[11px] text-[#667085]">{c.role}</div>
            </div>
            <div className="flex gap-[10px] text-[10.5px] text-[#667085]">
              <span className="flex items-center gap-[4px]">
                <MapPin size={11} /> {c.location}
              </span>
              <span className="flex items-center gap-[4px]">
                <Clock size={11} /> {c.experience}
              </span>
            </div>
            <div className="flex flex-wrap gap-[5px]">
              {c.tags.slice(0, 2).map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
            <div className="mt-auto flex w-full items-center justify-between border-t border-[#f2f4f7] pt-[10px]">
              <StagePill stage={c.stage} />
              <span className="text-[10.5px] font-semibold text-[#8b5cf6]">View profile →</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ── Analytics ────────────────────────────────────────────────────── */

const TREND = [32, 41, 38, 52, 49, 63, 58, 72, 69, 84, 80, 96];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const RANGES = { 3: "Last 3 months", 6: "Last 6 months", 12: "Last 12 months" } as const;
type Range = keyof typeof RANGES;

export function AnalyticsView() {
  const { toast } = useDemo();
  const [range, setRange] = useState<Range>(12);
  const [hover, setHover] = useState<number | null>(null);
  const data = TREND.slice(-range);
  const labels = MONTHS.slice(-range);
  const w = 560;
  const h = 170;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - (v / 100) * h] as const);
  const line = pts.map(([x, y]) => `${x},${y}`).join(" ");
  const factor = range / 12;

  return (
    <div>
      <ViewHeader
        title="Analytics"
        subtitle={`Hiring performance · ${RANGES[range]}`}
        actions={
          <>
            <Dropdown
              width={170}
              button={(open) => (
                <span className={`flex items-center gap-[6px] rounded-full px-[15px] py-[8px] text-[11.5px] font-semibold ring-1 transition ${open ? "bg-[#f5f3ff] text-[#7c3aed] ring-[#c4b5fd]" : "bg-white text-[#344054] ring-[#e4e7ec] hover:bg-[#f9fafb]"}`}>
                  <CalendarDays size={13} /> {RANGES[range]} <ChevronDown size={12} />
                </span>
              )}
            >
              {(close) =>
                ([3, 6, 12] as Range[]).map((r) => (
                  <MenuItem
                    key={r}
                    active={r === range}
                    onClick={() => {
                      setRange(r);
                      setHover(null);
                      close();
                    }}
                  >
                    {RANGES[r]}
                  </MenuItem>
                ))
              }
            </Dropdown>
            <Btn onClick={() => toast("Report exported as PDF")}>
              <Download size={13} /> Export report
            </Btn>
          </>
        }
      />
      <div className="grid grid-cols-4 gap-[14px]">
        {[
          ["Applications", Math.round(1284 * factor).toLocaleString("en-US"), "+12.4%"],
          ["Interviews", Math.round(186 * factor).toString(), "+8.1%"],
          ["Offers sent", Math.round(42 * factor).toString(), "+5.3%"],
          ["Time-to-hire", "21d", "−7 days"],
        ].map(([l, v, d]) => (
          <Card key={l} className="p-[16px] transition hover:-translate-y-[2px] hover:shadow-[0_12px_24px_rgba(16,24,40,0.08)]">
            <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#98a2b3]">{l}</div>
            <div className="mt-[8px] flex items-baseline justify-between">
              <span key={v} className="home-log-in text-[26px] font-bold tracking-[-0.03em]">
                {v}
              </span>
              <span className="flex items-center gap-[3px] rounded-full bg-[#ecfdf3] px-[7px] py-[2px] text-[10px] font-semibold text-[#027a48]">
                <TrendingUp size={11} /> {d}
              </span>
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-[14px] grid grid-cols-[1.65fr_1fr] gap-[14px]">
        <Card className="p-[18px]">
          <SectionLabel right="Hover the chart">Applications trend</SectionLabel>
          <div className="relative mt-[14px]">
            <svg key={range} viewBox={`0 0 ${w} ${h + 22}`} className="home-screen-in w-full overflow-visible" onMouseLeave={() => setHover(null)}>
              <defs>
                <linearGradient id="ld-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.28" />
                  <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                <line key={f} x1="0" x2={w} y1={h * f} y2={h * f} stroke="#f2f4f7" />
              ))}
              <polygon points={`0,${h} ${line} ${w},${h}`} fill="url(#ld-area)" />
              <polyline points={line} fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinejoin="round" />
              {hover !== null && <line x1={pts[hover][0]} x2={pts[hover][0]} y1="0" y2={h} stroke="#c4b5fd" strokeDasharray="4 4" />}
              {pts.map(([x, y], i) => (
                <g key={i}>
                  <rect x={x - w / data.length / 2} y="0" width={w / data.length} height={h} fill="transparent" className="cursor-pointer" onMouseEnter={() => setHover(i)} />
                  <circle cx={x} cy={y} r={hover === i ? 6 : 3} fill={hover === i ? "#8b5cf6" : "#fff"} stroke="#8b5cf6" strokeWidth="2" className="pointer-events-none transition-all" />
                </g>
              ))}
              {labels.map((m, i) => (
                <text key={m} x={(i / (labels.length - 1)) * w} y={h + 18} fontSize="10" fill={hover === i ? "#7c3aed" : "#98a2b3"} fontWeight={hover === i ? 700 : 400} textAnchor={i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle"}>
                  {m}
                </text>
              ))}
            </svg>
            {hover !== null && (
              <div
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-[8px] bg-[#111827] px-[9px] py-[5px] text-[10.5px] font-semibold whitespace-nowrap text-white shadow-lg"
                style={{ left: `${(pts[hover][0] / w) * 100}%`, top: `${(pts[hover][1] / (h + 22)) * 100}%`, marginTop: -10 }}
              >
                {labels[hover]} · {data[hover] * 12} applications
              </div>
            )}
          </div>
        </Card>
        <Card className="p-[18px]">
          <SectionLabel>Top sources</SectionLabel>
          <div className="mt-[14px] flex flex-col gap-[12px]">
            {[
              ["LinkedIn", 42, "#8b5cf6"],
              ["Careers page", 26, "#a78bfa"],
              ["Referrals", 18, "#f472b6"],
              ["Naukri", 9, "#38bdf8"],
              ["Other", 5, "#cbd5e1"],
            ].map(([n, v, c]) => (
              <div key={n as string} className="group">
                <div className="mb-[5px] flex justify-between text-[11px]">
                  <span className="font-medium text-[#344054] group-hover:text-[#7c3aed]">{n}</span>
                  <span className="font-bold">{v}%</span>
                </div>
                <span className="block h-[7px] overflow-hidden rounded-full bg-[#f2f4f7]">
                  <span key={range} className="home-grow block h-full rounded-full" style={{ width: `${(v as number) * 2}%`, background: c as string }} />
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Card className="mt-[14px] p-[18px]">
        <SectionLabel right="All roles">Hiring funnel</SectionLabel>
        <div className="mt-[12px] grid grid-cols-5 gap-[10px]">
          {[
            ["Applied", 1284, 100],
            ["Screened", 512, 64],
            ["Interviewed", 186, 38],
            ["Offered", 42, 18],
            ["Hired", 31, 12],
          ].map(([l, n, p]) => (
            <div key={l as string} className="group flex flex-col gap-[6px]">
              <div className="flex h-[54px] items-end">
                <span
                  key={range}
                  className="home-rise w-full rounded-[8px] bg-linear-to-t from-[#8b5cf6] to-[#c4b5fd] transition group-hover:from-[#7c3aed]"
                  style={{ height: `${p}%` }}
                />
              </div>
              <div className="text-[14px] font-bold">{Math.round((n as number) * factor).toLocaleString("en-US")}</div>
              <div className="text-[10px] text-[#667085]">{l}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ── Team ─────────────────────────────────────────────────────────── */

function InviteBody() {
  const { toast, closeModal } = useDemo();
  const [role, setRole] = useState("Recruiter");
  return (
    <div className="flex flex-col gap-[14px]">
      <div className="flex flex-col gap-[5px]">
        <span className="text-[10.5px] font-semibold text-[#344054]">Email address</span>
        <span className="flex h-[36px] items-center rounded-[10px] px-[12px] text-[12px] ring-1 ring-[#c4b5fd]">
          ankit@company.com
          <span className="home-caret ml-[2px] h-[14px] w-[1.5px] bg-[#8b5cf6]" />
        </span>
      </div>
      <div>
        <span className="text-[10.5px] font-semibold text-[#344054]">Role</span>
        <div className="mt-[6px] grid grid-cols-3 gap-[6px]">
          {["Recruiter", "Hiring manager", "Interviewer"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`cursor-pointer rounded-[10px] py-[9px] text-[11px] font-semibold ring-1 transition ${r === role ? "bg-[#f5f3ff] text-[#7c3aed] ring-[#c4b5fd]" : "text-[#475467] ring-[#e4e7ec] hover:bg-[#f9fafb]"}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-[8px]">
        <Btn variant="light" onClick={closeModal}>
          Cancel
        </Btn>
        <Btn
          variant="purple"
          onClick={() => {
            closeModal();
            toast(`Invite sent to ankit@company.com as ${role}`);
          }}
        >
          Send invite
        </Btn>
      </div>
    </div>
  );
}

export function TeamView() {
  const { modal, toast } = useDemo();
  return (
    <div>
      <ViewHeader
        title="Team"
        subtitle="7 members · 3 roles with custom permissions"
        actions={
          <Btn onClick={() => modal({ title: "Invite a teammate", subtitle: "They'll get an email to join your workspace", body: <InviteBody />, width: 440 })}>
            <Plus size={13} /> Invite member
          </Btn>
        }
      />
      <div className="grid grid-cols-[1fr_250px] gap-[14px]">
        <Card className="overflow-hidden">
          <div className="grid grid-cols-[2.2fr_1.2fr_0.9fr_0.9fr] border-b border-[#f2f4f7] bg-[#fcfcfd] px-[20px] py-[11px] text-[10px] font-semibold uppercase tracking-[0.06em] text-[#98a2b3]">
            <span>Member</span>
            <span>Role</span>
            <span>Status</span>
            <span>Last active</span>
          </div>
          {TEAM.map((m) => {
            const r = ROLE_STYLE[m.role];
            return (
              <div
                key={m.email}
                role="button"
                tabIndex={0}
                onClick={() => toast(m.status === "Invited" ? `Invite re-sent to ${m.name.split(" ")[0]}` : `${m.name} · ${m.role}`)}
                onKeyDown={() => undefined}
                className="grid cursor-pointer grid-cols-[2.2fr_1.2fr_0.9fr_0.9fr] items-center border-b border-[#f2f4f7] px-[20px] py-[11px] text-[12px] transition-colors last:border-0 hover:bg-[#faf8ff]"
              >
                <div className="flex items-center gap-[10px]">
                  <Avatar initials={m.initials} tint={m.tint} size={32} soft={false} />
                  <div>
                    <div className="font-bold">{m.name}</div>
                    <div className="text-[10.5px] text-[#667085]">{m.email}</div>
                  </div>
                </div>
                <span>
                  <span className="rounded-full px-[9px] py-[3px] text-[10px] font-semibold" style={{ background: r.bg, color: r.fg }}>
                    {m.role}
                  </span>
                </span>
                <span className="flex items-center gap-[6px] text-[11px] font-medium">
                  <span className={`h-[7px] w-[7px] rounded-full ${m.status === "Active" ? "bg-[#12b76a]" : "animate-pulse bg-[#f79009]"}`} />
                  {m.status}
                </span>
                <span className="text-[#667085]">{m.last}</span>
              </div>
            );
          })}
        </Card>
        <div className="flex flex-col gap-[14px]">
          <Card className="p-[18px]">
            <SectionLabel>Seats</SectionLabel>
            <div className="mt-[10px] text-[26px] font-bold tracking-[-0.03em]">
              7 <span className="text-[13px] font-semibold text-[#667085]">/ 10 used</span>
            </div>
            <span className="mt-[10px] block h-[7px] overflow-hidden rounded-full bg-[#f2f4f7]">
              <span className="home-grow block h-full w-[70%] rounded-full bg-[#8b5cf6]" />
            </span>
            <Btn variant="soft" className="mt-[12px] w-full" onClick={() => toast("Plan upgraded to 25 seats")}>
              Add more seats
            </Btn>
          </Card>
          <Card className="p-[18px]">
            <SectionLabel>Roles</SectionLabel>
            <div className="mt-[10px] flex flex-col gap-[9px] text-[11.5px]">
              {[
                ["Admin", 1],
                ["Recruiter", 2],
                ["Hiring manager", 2],
                ["Interviewer", 2],
              ].map(([r, n]) => (
                <div key={r as string} className="flex items-center justify-between">
                  <span className="font-medium text-[#344054]">{r}</span>
                  <span className="font-bold">{n}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ── Career site ──────────────────────────────────────────────────── */

const BRAND = [
  ["#8b5cf6", "#6d28d9"],
  ["#0ea5e9", "#0369a1"],
  ["#10b981", "#047857"],
  ["#f59e0b", "#c2410c"],
  ["#111827", "#374151"],
] as const;

export function CareerSiteView() {
  const { toast } = useDemo();
  const [sections, setSections] = useState<Record<string, boolean>>({
    "Hero banner": true,
    "About us": true,
    "Open roles": true,
    Benefits: true,
    Testimonials: false,
  });
  const [brand, setBrand] = useState(0);
  const [from, to] = BRAND[brand];

  return (
    <div>
      <ViewHeader
        title="Career site"
        subtitle="careers.company.com · Last published 2 days ago"
        actions={
          <>
            <Btn variant="light" onClick={() => toast("Live preview refreshed")}>
              <ExternalLink size={13} /> View live
            </Btn>
            <Btn onClick={() => toast("Career site published")}>Publish changes</Btn>
          </>
        }
      />
      <div className="grid grid-cols-[230px_1fr] gap-[14px]">
        <Card className="flex flex-col gap-[16px] p-[16px]">
          <div>
            <SectionLabel>Sections</SectionLabel>
            <div className="mt-[10px] flex flex-col gap-[6px]">
              {Object.entries(sections).map(([s, on]) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSections((x) => ({ ...x, [s]: !on }))}
                  className="flex cursor-pointer items-center justify-between rounded-[10px] bg-[#f9fafb] px-[10px] py-[8px] text-[11.5px] font-medium transition hover:bg-[#f5f3ff]"
                >
                  {s}
                  <span className={`flex h-[16px] w-[28px] items-center rounded-full p-[2px] transition-colors duration-200 ${on ? "bg-[#8b5cf6]" : "bg-[#d0d5dd]"}`}>
                    <span className={`h-[12px] w-[12px] rounded-full bg-white shadow transition-transform duration-200 ${on ? "translate-x-[12px]" : ""}`} />
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <SectionLabel>Brand color</SectionLabel>
            <div className="mt-[10px] flex gap-[8px]">
              {BRAND.map(([c], i) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Brand color ${i + 1}`}
                  onClick={() => setBrand(i)}
                  className={`h-[24px] w-[24px] cursor-pointer rounded-full transition hover:scale-110 ${i === brand ? "ring-2 ring-offset-2" : ""}`}
                  style={{ background: c, ["--tw-ring-color" as string]: c }}
                />
              ))}
            </div>
          </div>
          <div>
            <SectionLabel>Domain</SectionLabel>
            <div className="mt-[10px] flex items-center gap-[8px] rounded-[10px] bg-[#ecfdf3] px-[10px] py-[8px] text-[11px] font-medium text-[#027a48]">
              <Globe size={13} /> careers.company.com
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center gap-[6px] border-b border-[#f2f4f7] px-[14px] py-[9px]">
            <span className="h-[8px] w-[8px] rounded-full bg-[#fda29b]" />
            <span className="h-[8px] w-[8px] rounded-full bg-[#fedf89]" />
            <span className="h-[8px] w-[8px] rounded-full bg-[#a6f4c5]" />
            <span className="ml-[10px] flex-1 rounded-full bg-[#f2f4f7] px-[10px] py-[3px] text-[10px] text-[#667085]">careers.company.com</span>
          </div>
          {sections["Hero banner"] && (
            <div className="home-screen-in px-[28px] py-[24px] text-white transition-[background] duration-500" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/70">We&apos;re hiring</div>
              <div className="mt-[6px] text-[24px] font-bold leading-tight tracking-[-0.03em]">Build the future of hiring with us.</div>
              <div className="mt-[6px] text-[11.5px] text-white/80">Remote-first team · 6 open roles · Great benefits</div>
              <span className="mt-[12px] inline-block rounded-full bg-white px-[14px] py-[6px] text-[11px] font-semibold" style={{ color: to }}>
                View open roles
              </span>
            </div>
          )}
          {sections["About us"] && (
            <div className="home-screen-in border-b border-[#f2f4f7] px-[18px] py-[12px] text-[11px] leading-[1.5] text-[#475467]">
              <b className="text-[#111827]">About us · </b>We build tools that help 2,000+ teams hire faster and fairer.
            </div>
          )}
          {sections["Open roles"] && (
            <div className="home-screen-in flex flex-col gap-[8px] p-[18px]">
              {JOBS.slice(0, sections["Hero banner"] ? 4 : 5).map((j) => (
                <div key={j.title} className="flex items-center justify-between rounded-[12px] px-[12px] py-[9px] ring-1 ring-[#f2f4f7] transition-colors hover:bg-[#f9fafb]">
                  <div>
                    <div className="text-[12px] font-bold">{j.title}</div>
                    <div className="text-[10.5px] text-[#667085]">
                      {j.team} · {j.location}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toast(`Application form opened · ${j.title}`)}
                    className="cursor-pointer rounded-full px-[10px] py-[4px] text-[10px] font-semibold text-white transition hover:opacity-90 active:scale-95"
                    style={{ background: from }}
                  >
                    Apply
                  </button>
                </div>
              ))}
            </div>
          )}
          {sections.Benefits && !sections["Hero banner"] && (
            <div className="home-screen-in grid grid-cols-3 gap-[8px] px-[18px] pb-[18px] text-[10.5px] font-semibold">
              {["🏝 Unlimited PTO", "🏥 Health cover", "💻 Remote setup"].map((b) => (
                <span key={b} className="rounded-[10px] bg-[#f9fafb] px-[10px] py-[9px]">
                  {b}
                </span>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
