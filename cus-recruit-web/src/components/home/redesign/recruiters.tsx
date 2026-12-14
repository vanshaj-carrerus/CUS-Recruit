import type { ReactNode } from "react";

import { Avatar, Chip, Eyebrow, NameBlock } from "./ui";

/* ── Tile shells ──────────────────────────────────────────────────── */

function Tile({
  bg,
  title,
  desc,
  wide = false,
  children,
}: {
  bg: string;
  title: string;
  desc: string;
  wide?: boolean;
  children: ReactNode;
}) {
  if (wide) {
    return (
      <div
        className="flex min-h-[260px] min-w-0 flex-[2_1_440px] flex-wrap items-center gap-4 rounded-[22px] p-5 sm:p-6"
        style={{ background: bg }}
      >
        <div className="flex min-w-0 flex-[1_1_200px] flex-col gap-2">
          <span className="text-2xl font-bold leading-[1.25] tracking-[-0.01em]">{title}</span>
          <span className="text-[13px] leading-[1.6] text-[#2b2833]">{desc}</span>
        </div>
        <div className="relative flex min-h-[200px] min-w-0 flex-[1.3_1_320px] items-center justify-center overflow-hidden rounded-2xl bg-white/35 p-4">
          {children}
        </div>
      </div>
    );
  }
  return (
    <div
      className="flex min-h-[260px] min-w-0 flex-[1_1_240px] flex-col gap-1.5 rounded-[22px] p-5 sm:p-6"
      style={{ background: bg }}
    >
      <div className="flex flex-col gap-1.5">
        <span className="text-[19px] font-bold leading-[1.25] tracking-[-0.01em]">{title}</span>
        <span className="text-[13px] leading-[1.6] text-[#2b2833]">{desc}</span>
      </div>
      <div className="relative mt-1.5 flex min-h-[160px] flex-1 items-center justify-center overflow-hidden rounded-2xl bg-white/35 p-4">
        {children}
      </div>
    </div>
  );
}

function MiniCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex w-full flex-col gap-[9px] rounded-[14px] bg-white p-3 ${className}`}>{children}</div>;
}

function Badge({ children, className, dark = false }: { children: ReactNode; className: string; dark?: boolean }) {
  return (
    <span
      className={`absolute flex items-center gap-[5px] whitespace-nowrap rounded-full px-2.5 py-[5px] text-[10px] font-extrabold ${dark ? "bg-[#1c1a22] text-white" : "bg-white"} ${className}`}
    >
      {children}
    </span>
  );
}

/* ── Visuals ──────────────────────────────────────────────────────── */

function DirectConnect() {
  return (
    <div className="relative mx-auto h-[220px] w-full max-w-[440px]">
      <div className="absolute inset-y-0 left-[18%] right-0 flex flex-col gap-[9px] rounded-[14px] border border-[#ece9f1] bg-white p-3.5">
        <div className="flex items-center gap-2 pl-11">
          <NameBlock name="Sara Kim" sub="Senior Recruiter · Northwind" nameClass="text-xs" subClass="text-[10px] text-[#6d4fd8]" />
          <Chip bg="#e7f8ec" color="#2a9a55">● Online</Chip>
        </div>
        <div className="flex flex-col gap-[7px] pl-11">
          <span className="max-w-[90%] self-start rounded-[10px_10px_10px_2px] bg-[#f3f0fa] px-2.5 py-[7px] text-[10px] leading-[1.4]">
            Hi Jane, your profile fits our Product Designer role.
          </span>
          <span className="max-w-[80%] self-end rounded-[10px_10px_2px_10px] bg-[#8b5cf6] px-2.5 py-[7px] text-[10px] leading-[1.4] text-white">
            Thanks! Happy to chat this week.
          </span>
          <span className="flex gap-[3px] self-start rounded-[10px] bg-[#f3f0fa] px-2.5 py-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-[5px] w-[5px] rounded-full bg-[#a78bfa]" />
            ))}
          </span>
        </div>
        <div className="mt-auto flex items-center gap-1.5 rounded-[9px] border border-[#ece9f1] px-2 py-1.5">
          <span className="flex-1 text-[10px] text-[#8e8a9c]">Write a message…</span>
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#8b5cf6] text-[10px] text-white">↑</span>
        </div>
      </div>
      <div className="absolute left-0 top-[18px] flex w-24 flex-col items-center gap-1.5 rounded-[14px] border border-[#ece9f1] bg-white px-2 py-3 text-center">
        <Avatar initials="SK" bg="#8b5cf6" size={44} fontSize={16} />
        <span className="text-[11px] font-extrabold">Sara Kim</span>
        <div className="flex w-full flex-col gap-1 text-[10px] text-[#8e8a9c]">
          <span className="rounded-[7px] bg-[#f6f3ff] p-1">
            <b className="text-[#1c1a22]">6</b> roles
          </span>
          <span className="rounded-[7px] bg-[#f6f3ff] p-1">
            <b className="text-[#1c1a22]">14</b> hired
          </span>
        </div>
      </div>
      <Badge dark className="bottom-2.5 left-1 px-[11px] py-[7px]">
        ⏱ Replies in ~1h
      </Badge>
    </div>
  );
}

function RecruiterContact() {
  const team = [
    ["AL", "#2a9a55", "Alex Lee", "Talent Partner"],
    ["MR", "#8b5cf6", "Mia Ross", "Hiring Manager"],
    ["DK", "#e0702d", "Dan Kim", "Recruiter"],
  ];
  return (
    <div className="flex w-full max-w-[250px] flex-col gap-2.5 rounded-[14px] bg-[#1c1a22] p-3.5 text-white">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-extrabold">Hiring team</span>
        <span className="text-[9px] font-bold text-[#9af7b8]">● 3 available</span>
      </div>
      {team.map(([i, bg, name, role]) => (
        <div key={i} className="flex items-center gap-2">
          <Avatar initials={i} bg={bg} size={24} />
          <NameBlock name={name} sub={role} subClass="text-[9px] font-semibold text-[#a4a1ad]" />
          <span className="flex gap-1">
            {["✉", "☎"].map((ic) => (
              <span key={ic} className="flex h-5 w-5 items-center justify-center rounded-md bg-white/10 text-[10px]">
                {ic}
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

function StepLine({ color, done, label }: { color: string; done: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      {done ? (
        <span
          className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-[8px] font-extrabold text-white"
          style={{ background: color }}
        >
          ✓
        </span>
      ) : (
        <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 bg-white" style={{ borderColor: color }} />
      )}
      <span className="text-[10px] font-bold">{label}</span>
    </div>
  );
}

function RecruiterRequests() {
  return (
    <>
      <MiniCard className="mb-6 max-w-[230px]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold">Request #2048</span>
          <Chip bg="#fde9fb" color="#c04cb8">In progress</Chip>
        </div>
        <div className="flex flex-wrap gap-[5px]">
          <span className="rounded-full bg-[#c04cb8] px-2 py-1 text-[9px] font-extrabold text-white">Resume review</span>
          <span className="rounded-full bg-[#f6f4f9] px-2 py-1 text-[9px] font-bold text-[#8e8a9c]">Interview prep</span>
        </div>
        <StepLine color="#c04cb8" done label="Request sent" />
        <StepLine color="#c04cb8" done label="Assigned to recruiter" />
        <StepLine color="#c04cb8" done={false} label="Feedback ready" />
      </MiniCard>
      <Badge className="bottom-3 right-2.5">
        <Avatar initials="AL" bg="#2a9a55" size={18} fontSize={6} />
        Alex picked this up
      </Badge>
    </>
  );
}

function AskAboutJob() {
  return (
    <>
      <MiniCard className="mb-[22px] max-w-[230px]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold">#ux-designer-role</span>
          <span className="flex">
            <Avatar initials="JD" bg="#e0702d" size={18} fontSize={6} />
            <span className="-ml-[5px]">
              <Avatar initials="LM" bg="#c99a10" size={18} fontSize={6} />
            </span>
          </span>
        </div>
        <div className="flex items-start gap-[7px]">
          <Avatar initials="JD" bg="#e0702d" size={22} fontSize={8} />
          <span className="rounded-[4px_10px_10px_10px] bg-[#f6f4f9] px-[9px] py-[7px] text-[10px] font-semibold leading-[1.4]">
            Is this role remote-friendly?
          </span>
        </div>
        <div className="flex items-start gap-[7px]">
          <Avatar initials="LM" bg="#c99a10" size={22} fontSize={8} />
          <span className="rounded-[4px_10px_10px_10px] bg-[#fff6cc] px-[9px] py-[7px] text-[10px] font-semibold leading-[1.4]">
            Yes, fully remote within the EU.
          </span>
        </div>
      </MiniCard>
      <Badge dark className="bottom-3.5 left-1/2 -translate-x-1/2">
        ✓ Answered in 12 min
      </Badge>
    </>
  );
}

const HEARTS = [
  "left-[6%] top-[14%] text-lg opacity-50 -rotate-[14deg]",
  "left-[14%] bottom-[18%] text-xs opacity-35 rotate-[10deg]",
  "right-[8%] top-[10%] text-sm opacity-45 rotate-[16deg]",
  "right-[16%] top-[34%] text-[10px] opacity-30 -rotate-[8deg]",
];

function ExpressInterest() {
  return (
    <div className="relative mx-auto flex h-[220px] w-full max-w-[440px] items-center justify-center">
      {HEARTS.map((h) => (
        <span key={h} className={`absolute leading-none text-[#e04848] ${h}`}>
          ♥
        </span>
      ))}
      <div className="relative flex w-full flex-col gap-3 rounded-[18px] bg-white p-4 sm:w-[min(86%,280px)]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#1c1a22] text-base font-extrabold text-white">
            N
          </span>
          <NameBlock name="UI Designer" sub="Northwind · Remote" nameClass="text-sm" subClass="text-[10px] text-[#8e8a9c]" />
          <Chip bg="#ffe9e9" color="#e04848">87% match</Chip>
        </div>
        <div className="flex flex-wrap gap-[5px]">
          <Chip>Remote</Chip>
          <Chip>$90–110k</Chip>
          <Chip>Figma</Chip>
        </div>
        <div className="relative flex items-center justify-center gap-2 rounded-xl bg-[#e04848] p-[11px] text-[13px] font-extrabold text-white">
          I&apos;m interested
          <span className="absolute -bottom-3.5 right-[22%] -rotate-[18deg] text-[22px] leading-none text-[#1c1a22]">➤</span>
        </div>
      </div>
      <div className="absolute bottom-1.5 right-0 flex items-center gap-[7px] whitespace-nowrap rounded-full bg-[#1c1a22] py-[5px] pl-[5px] pr-[11px] text-white">
        <span className="flex">
          <Avatar initials="AL" bg="#2a9a55" size={22} fontSize={8} />
          <span className="-ml-1.5">
            <Avatar initials="MR" bg="#8b5cf6" size={22} fontSize={8} />
          </span>
        </span>
        <span className="text-[10px] font-extrabold">Sent to 2 recruiters</span>
      </div>
    </div>
  );
}

function RecruiterMatch() {
  const roles = [
    { role: "Product Designer", where: "Northwind · Remote", pct: 94, top: true },
    { role: "UX Researcher", where: "Lumen · Hybrid", pct: 81, top: false },
  ];
  return (
    <>
      <MiniCard className="mt-5 max-w-[240px]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold">Roles matched for you</span>
          <span className="text-[9px] font-bold text-[#1d8ea3]">3 new</span>
        </div>
        {roles.map((r) => (
          <div
            key={r.role}
            className={`flex flex-col gap-[5px] rounded-[9px] p-2 ${r.top ? "bg-[#e6f6fa]" : "bg-[#f8f7fa]"}`}
          >
            <div className="flex items-center gap-2">
              <NameBlock name={r.role} sub={r.where} subClass="text-[9px] font-semibold text-[#8e8a9c]" />
              <span
                className={`rounded-full px-[7px] py-[3px] text-[10px] font-extrabold ${r.top ? "bg-[#1d8ea3] text-white" : "bg-[#e6f6fa] text-[#1d8ea3]"}`}
              >
                {r.pct}%
              </span>
            </div>
            <div className="h-1 rounded-full bg-[#e3eef1]">
              <div className="h-full rounded-full bg-[#1d8ea3]" style={{ width: `${r.pct}%` }} />
            </div>
          </div>
        ))}
      </MiniCard>
      <Badge dark className="right-3 top-3">
        ★ Top 5% candidate
      </Badge>
    </>
  );
}

function ApplicationStatus() {
  const steps = [
    { label: "Applied", date: "Nov 2", state: "done" },
    { label: "Screening", date: "Nov 5", state: "done" },
    { label: "Interview", date: "Thu 3 PM", state: "current" },
    { label: "Offer", date: "—", state: "todo" },
  ] as const;
  return (
    <>
      <MiniCard className="mb-5 max-w-[230px]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold">Product Designer</span>
          <Chip bg="#fff0e6" color="#e0702d">Interview</Chip>
        </div>
        {steps.map((s) => {
          const current = s.state === "current";
          return (
            <div
              key={s.label}
              className={`flex items-center gap-[9px] ${current ? "-mx-[7px] rounded-lg bg-[#fff0e6] px-[7px] py-1.5" : ""}`}
            >
              <span
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[8px] font-extrabold"
                style={{
                  background: s.state === "done" ? "#2a9a55" : current ? "#e0702d" : "#ede9f1",
                  color: s.state === "todo" ? "#a4a1ad" : "#fff",
                }}
              >
                {s.state === "done" ? "✓" : current ? "•" : ""}
              </span>
              <span className={`flex-1 text-[11px] font-bold ${s.state === "todo" ? "text-[#8e8a9c]" : ""}`}>{s.label}</span>
              <span className="text-[9px] font-bold" style={{ color: current ? "#e0702d" : "#8e8a9c" }}>
                {s.date}
              </span>
            </div>
          );
        })}
      </MiniCard>
      <Badge className="bottom-2.5 right-2.5">
        <Avatar initials="AL" bg="#2a9a55" size={18} fontSize={6} />
        Alex Lee · your recruiter
      </Badge>
    </>
  );
}

function RequestInterview() {
  return (
    <>
      <MiniCard className="mb-[22px] max-w-[230px]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold">Thu, Nov 17</span>
          <span className="text-[10px] font-extrabold text-[#5b52e0]">‹ ›</span>
        </div>
        <span className="text-[9px] font-bold text-[#8e8a9c]">Pick a time · 30 min video call</span>
        <div className="flex gap-[5px]">
          {["10:00", "1:30", "3:00"].map((t, i) => (
            <span
              key={t}
              className={`flex-1 rounded-lg py-[7px] text-center text-[10px] font-extrabold ${i === 2 ? "bg-[#5b52e0] text-white" : "bg-[#f1eff5] text-[#55516a]"}`}
            >
              {t}
            </span>
          ))}
        </div>
        <span className="rounded-lg bg-[#1c1a22] px-2.5 py-1.5 text-center text-[10px] font-extrabold text-white">
          Request interview
        </span>
      </MiniCard>
      <Badge className="bottom-3.5 right-3.5 !bg-[#5b52e0] text-white">✓ Request sent</Badge>
    </>
  );
}

function ShareWithRecruiter() {
  const recipients = [
    { i: "AL", bg: "#2a9a55", name: "Alex Lee", what: "Opened resume", ok: true, pos: "sm:top-3" },
    { i: "MR", bg: "#8b5cf6", name: "Mia Ross", what: "Viewed portfolio", ok: true, pos: "sm:top-1/2 sm:-translate-y-1/2" },
    { i: "TK", bg: "#1c1a22", name: "Tom King", what: "Delivered", ok: false, pos: "sm:bottom-3" },
  ];
  // Phones: profile card stacked above the recipient list. sm+: the design's fan-out layout.
  return (
    <div className="relative mx-auto flex w-full max-w-[440px] flex-col gap-2 sm:block sm:h-[220px]">
      <svg
        viewBox="0 0 440 220"
        preserveAspectRatio="none"
        className="absolute inset-0 hidden h-full w-full sm:block"
        aria-hidden="true"
      >
        <path
          d="M190 110 C240 110 240 34 290 34 M190 110 L290 110 M190 110 C240 110 240 186 290 186"
          fill="none"
          stroke="#f0a477"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      </svg>
      <div className="flex w-full flex-col gap-2 rounded-[14px] border border-[#ece9f1] bg-white p-3 sm:absolute sm:left-0 sm:top-1/2 sm:w-[min(190px,48%)] sm:-translate-y-1/2">
        <div className="flex items-center gap-2">
          <Avatar initials="JD" bg="#e0702d" size={32} fontSize={12} />
          <NameBlock name="Jane Doe" sub="Product Designer" nameClass="text-xs" subClass="text-[10px] text-[#8e8a9c]" />
        </div>
        {[
          ["PDF", "Resume.pdf", "240 KB"],
          ["↗", "Portfolio", "janedoe.design"],
        ].map(([ic, name, sub]) => (
          <div key={name} className="flex items-center gap-2 rounded-[9px] bg-[#fff6f0] px-2 py-1.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white text-[8px] font-extrabold text-[#e0702d]">
              {ic}
            </span>
            <NameBlock name={name} sub={sub} nameClass="text-xs" subClass="text-[10px] text-[#8e8a9c]" />
          </div>
        ))}
        <span className="rounded-lg bg-[#e0702d] p-[7px] text-center text-[10px] font-extrabold text-white">Share profile ↗</span>
      </div>
      {recipients.map((r) => (
        <div
          key={r.i}
          className={`flex w-full items-center gap-[7px] rounded-[14px] border border-[#ece9f1] bg-white px-[9px] py-[7px] sm:absolute sm:right-0 sm:w-[min(160px,46%)] ${r.pos}`}
        >
          <Avatar initials={r.i} bg={r.bg} size={24} />
          <NameBlock name={r.name} sub={r.what} nameClass="text-xs" subClass="text-[10px] text-[#8e8a9c]" />
          {r.ok ? <Chip bg="#e7f8ec" color="#2a9a55">✓</Chip> : <Chip color="#8e8a9c">Sent</Chip>}
        </div>
      ))}
    </div>
  );
}

/* ── Section ──────────────────────────────────────────────────────── */

export function RecruiterConnection() {
  return (
    <section className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-col gap-3.5">
          <Eyebrow>RECRUITER CONNECTION</Eyebrow>
          <h2 className="m-0 text-[clamp(30px,3.6vw,42px)] font-bold leading-[1.08] tracking-[-0.035em]">
            Connect directly with <span className="text-[#8b5cf6]">recruiters.</span>
          </h2>
        </div>
        <p className="m-0 max-w-[400px] text-[15px] leading-[1.55] text-[#55516a]">
          Get the right guidance, your dream job, and the perfect opportunity — from application to interview.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <div className="flex flex-wrap gap-3">
          <Tile wide bg="#a78bfa" title="Direct Recruiter Connect" desc="Connect directly with recruiters managing relevant opportunities.">
            <DirectConnect />
          </Tile>
          <Tile bg="#9af7b8" title="Recruiter Contact" desc="Get in touch with recruiters and hiring teams when you need more information.">
            <RecruiterContact />
          </Tile>
          <Tile bg="#ee9af0" title="Recruiter Requests" desc="Request recruiter assistance and get the support you need throughout your application.">
            <RecruiterRequests />
          </Tile>
        </div>
        <div className="flex flex-wrap gap-3">
          <Tile bg="#fff0a0" title="Ask About This Job" desc="Have questions about a role? Get answers directly from the recruitment team.">
            <AskAboutJob />
          </Tile>
          <Tile wide bg="#ff9c9c" title="Express Interest" desc="Let recruiters know you're interested in an opportunity.">
            <ExpressInterest />
          </Tile>
          <Tile bg="#a0e8f5" title="Recruiter Match" desc="Discover opportunities that match your skills, experience, and career goals.">
            <RecruiterMatch />
          </Tile>
        </div>
        <div className="flex flex-wrap gap-3">
          <Tile bg="#ffc9a8" title="Application Status" desc="Stay informed about your application and know what happens next.">
            <ApplicationStatus />
          </Tile>
          <Tile bg="#c4bffb" title="Request an Interview" desc="Request an interview or express your availability directly to the recruitment team.">
            <RequestInterview />
          </Tile>
          <Tile wide bg="#ffd2b3" title="Share With Recruiter" desc="Easily share your profile, resume, or opportunity with recruiters.">
            <ShareWithRecruiter />
          </Tile>
        </div>
      </div>
    </section>
  );
}
