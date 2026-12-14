import Link from "next/link";
import type { ReactNode } from "react";

import { Avatar, AvatarStack, Chip, cssVars, LiveDot, NameBlock, SectionTag } from "./ui";

export function VisionBanner() {
  return (
    <section className="mb-20 flex flex-wrap items-center justify-between gap-7 rounded-[28px] bg-[#8b5cf6] px-[clamp(24px,5vw,56px)] py-[clamp(36px,6vw,64px)] text-white sm:mb-[110px]">
      <div className="flex max-w-[580px] flex-col items-start gap-3.5">
        <span className="text-[10px] font-bold tracking-[0.08em]">CUS RECRUIT</span>
        <h2 className="m-0 text-[clamp(40px,5.4vw,64px)] font-bold leading-none tracking-[-0.045em]">
          Built for what’s next.
        </h2>
        <p className="m-0 max-w-[540px] text-[15px] leading-[1.55] text-pretty">
          Give your team the tools to move forward, work smarter, and achieve more.
        </p>
      </div>
      <Link
        href="/book-a-demo"
        className="shrink-0 rounded-full bg-[#1c1a22] px-6 py-[15px] text-[13px] font-bold text-white transition hover:bg-black"
      >
        Get Started →
      </Link>
    </section>
  );
}

/* ── Card shells ──────────────────────────────────────────────────── */

function FeatureCard({
  n,
  title,
  desc,
  bg,
  numColor,
  descColor,
  children,
}: {
  n: string;
  title: string;
  desc: string;
  bg: string;
  numColor: string;
  descColor: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-[300px] flex-col gap-1.5 rounded-[18px] p-[18px]" style={{ background: bg }}>
      <span className="home-mono text-[10px]" style={{ color: numColor }}>
        {n}
      </span>
      <span className="text-[19px] font-bold">{title}</span>
      <span className="text-[13px] leading-[1.5]" style={{ color: descColor }}>
        {desc}
      </span>
      {children}
    </div>
  );
}

/** Free-form area with floating cards. */
function Stage({ children }: { children: ReactNode }) {
  return <div className="relative mt-2.5 min-h-[200px] flex-1 overflow-hidden rounded-xl bg-white/30">{children}</div>;
}

/** Area with one centered white card. */
function Centered({ children }: { children: ReactNode }) {
  return (
    <div className="mt-2.5 flex min-h-[170px] flex-1 items-center justify-center rounded-xl bg-white/35 p-4">
      <div className="flex w-full max-w-[250px] flex-col gap-3 rounded-[14px] bg-white p-3.5 shadow-[0_8px_20px_rgba(28,26,34,0.08)]">
        {children}
      </div>
    </div>
  );
}

const floatCard = "absolute rounded-xl bg-white shadow-[0_12px_28px_rgba(28,26,34,0.16)] home-float";

function Initials({ children, size = 24 }: { children: string; size?: number }) {
  return <Avatar initials={children} bg="#f3f2f5" color="#1c1a22" size={size} ring={false} />;
}

function BigNumber({ value, unit }: { value: string; unit: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-[30px] font-extrabold leading-none tracking-[-0.04em]">{value}</span>
      <span className="text-[10px] font-bold text-[#8e8a9c]">{unit}</span>
    </div>
  );
}

function InkBar({ value }: { value: number }) {
  return (
    <div className="h-[5px] rounded-full bg-[#f3f2f5]">
      <div className="h-full rounded-full bg-[#1c1a22]" style={{ width: `${value}%` }} />
    </div>
  );
}

/* ── Cards ────────────────────────────────────────────────────────── */

const SOURCE_BARS = [
  { h: 60, on: false, d: "0.85s" },
  { h: 90, on: true, d: "0.53s" },
  { h: 45, on: false, d: "0.08s" },
  { h: 75, on: false, d: "0.12s" },
  { h: 35, on: false, d: "0.73s" },
];

function DiscoverTalent() {
  const people = [
    { i: "AK", bg: "#a78bfa", name: "Aisha Khan", sub: "Figma · 7 yrs", tag: <Chip bg="#6d4fd8" color="#fff">Top</Chip> },
    { i: "JS", bg: "#ff9c9c", name: "Jon Silva", sub: "Design systems", tag: <Chip bg="#efe9ff" color="#6d4fd8">New</Chip> },
    { i: "RL", bg: "#5fd48b", name: "Rae Lin", sub: "UX research", tag: null },
  ];
  return (
    <Stage>
      <div className={`${floatCard} left-[8%] right-[22%] top-4`} style={cssVars({ "--delay": "0.45s" })}>
        <div className="flex flex-col gap-[9px] p-2.5">
          <div className="flex items-center gap-1.5 rounded-lg border border-[#ecebf0] px-2 py-1.5">
            <span className="h-2 w-2 rounded-full border-2 border-[#a4a1ad]" />
            <span className="text-[10px] font-semibold">Product designer</span>
            <span className="ml-auto rounded-[5px] bg-[#6d4fd8] px-1.5 py-0.5 text-[8px] font-extrabold text-white">248</span>
          </div>
          {people.map((p) => (
            <div key={p.i} className="flex items-center gap-2">
              <Avatar initials={p.i} bg={p.bg} size={24} />
              <NameBlock name={p.name} sub={p.sub} nameClass="text-[10px]" subClass="text-[8px] text-[#8e8a9c]" />
              {p.tag}
            </div>
          ))}
        </div>
      </div>
      <div
        className={`${floatCard} bottom-3.5 right-[6%] w-[120px] rotate-3`}
        style={cssVars({ "--dur": "4.4s", "--delay": "0.9s" })}
      >
        <div className="flex flex-col gap-[5px] px-2.5 py-[9px]">
          <span className="text-[8px] font-bold uppercase tracking-[0.06em] text-[#8e8a9c]">Sources</span>
          <div className="flex h-[30px] items-end gap-[5px]">
            {SOURCE_BARS.map((b, i) => (
              <span
                key={i}
                className="home-pop flex-1 rounded-[3px]"
                style={{ height: `${b.h}%`, background: b.on ? "#6d4fd8" : "#d9cffb", ...cssVars({ "--delay": b.d }) }}
              />
            ))}
          </div>
        </div>
      </div>
    </Stage>
  );
}

function SmartMatching() {
  return (
    <Centered>
      <div className="flex items-center gap-2">
        <Initials size={30}>MC</Initials>
        <NameBlock name="Maya" sub="Candidate" />
      </div>
      <BigNumber value="92%" unit="match" />
      <InkBar value={92} />
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-[#1c1a22] text-[10px] font-extrabold text-white">
          N
        </span>
        <NameBlock name="Frontend Lead" sub="Northwind · Remote" />
      </div>
    </Centered>
  );
}

function InterviewIntelligence() {
  return (
    <Centered>
      <div className="flex items-center gap-2">
        <Initials>PS</Initials>
        <NameBlock name="Interview · Priya" sub="Today, 3:00 PM" />
        <Chip>● Rec</Chip>
      </div>
      <div className="flex flex-col gap-[3px] rounded-[9px] bg-[#f3f2f5] p-[9px]">
        <span className="text-[10px] font-extrabold">AI summary</span>
        <span className="text-[10px] leading-[1.4] text-[#55516a]">Strong systems thinking, clear communicator.</span>
      </div>
      <div className="flex justify-end">
        <Chip bg="#1c1a22" color="#fff">Hire ✓</Chip>
      </div>
    </Centered>
  );
}

function CandidateScoring() {
  return (
    <Centered>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Initials>MC</Initials>
          <NameBlock name="Maya Chen" sub="Frontend" />
        </div>
        <Chip bg="#1c1a22" color="#fff">Top 5%</Chip>
      </div>
      <BigNumber value="88" unit="fit score" />
      {[
        ["React", 94],
        ["Testing", 78],
      ].map(([skill, v]) => (
        <div key={skill} className="flex flex-col gap-1">
          <div className="flex justify-between text-[10px] font-bold">
            <span>{skill}</span>
            <span>{v}</span>
          </div>
          <InkBar value={v as number} />
        </div>
      ))}
    </Centered>
  );
}

function HiringCollaboration() {
  return (
    <Stage>
      <div className={`${floatCard} left-[7%] right-[26%] top-3.5`} style={cssVars({ "--delay": "0.45s" })}>
        <div className="flex flex-col gap-[7px] p-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold">#hiring-design</span>
            <AvatarStack size={18} overlap={6} people={[["DK", "#5b52e0"], ["LM", "#e0702d"], ["+3", "#1c1a22"]]} />
          </div>
          <div className="flex items-start gap-1.5">
            <Avatar initials="DK" bg="#5b52e0" size={20} fontSize={8} />
            <span className="rounded-lg bg-[#f1eff5] px-2 py-[5px] text-[9px] leading-[1.35]">
              Maya&apos;s portfolio is great. Move to panel?
            </span>
          </div>
          <div className="flex items-start gap-1.5">
            <Avatar initials="LM" bg="#e0702d" size={20} fontSize={8} />
            <span className="rounded-lg bg-[#e6fbee] px-2 py-[5px] text-[9px] leading-[1.35]">Agreed, booking Thursday.</span>
          </div>
        </div>
      </div>
      <div
        className={`${floatCard} right-[6%] top-[30px] w-[92px] rotate-[4deg]`}
        style={cssVars({ "--dur": "4.4s", "--delay": "0.9s" })}
      >
        <div className="flex flex-col items-center gap-[5px] p-2.5">
          <span className="text-[8px] font-bold uppercase tracking-[0.06em] text-[#8e8a9c]">Vote</span>
          <div className="flex gap-1">
            <span className="flex h-[22px] w-[22px] items-center justify-center rounded-md bg-[#1f9a54] text-[11px] font-extrabold text-white">
              4
            </span>
            <span className="flex h-[22px] w-[22px] items-center justify-center rounded-md bg-[#f1eff5] text-[11px] font-extrabold text-[#8e8a9c]">
              1
            </span>
          </div>
          <span className="text-[8px] font-extrabold text-[#1f9a54]">Hire</span>
        </div>
      </div>
      <div
        className="home-float absolute bottom-3 left-[12%] flex items-center gap-1.5 rounded-full bg-[#1c1a22] px-[11px] py-1.5 text-[9px] font-bold text-white shadow-[0_8px_18px_rgba(28,26,34,0.25)]"
        style={cssVars({ "--dur": "3.2s", "--delay": "1.35s" })}
      >
        <LiveDot />5 reviewers aligned
      </div>
    </Stage>
  );
}

function RecruitmentAutomation() {
  const done = "flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold";
  return (
    <Centered>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-extrabold">Auto-screen</span>
        <Chip>● Running</Chip>
      </div>
      <div className="flex items-center">
        <span className={`${done} bg-[#1c1a22] text-white`}>✓</span>
        <span className="h-0.5 flex-1 bg-[#f3f2f5]" />
        <span className={`${done} bg-[#1c1a22] text-white`}>✓</span>
        <span className="h-0.5 flex-1 bg-[#f3f2f5]" />
        <span className={`${done} border-2 border-[#1c1a22]`}>3</span>
      </div>
      <div className="flex justify-between text-[9px] font-bold text-[#8e8a9c]">
        <span>Applied</span>
        <span>Scored</span>
        <span>Invite</span>
      </div>
      <span className="text-[11px]">
        <b>12h</b> saved per week
      </span>
    </Centered>
  );
}

const FEATURES = [
  {
    title: "Discover Talent",
    desc: "Find qualified candidates from your talent pipeline and hiring channels, all in one place.",
    bg: "#a78bfa",
    num: "#3c2c6a",
    text: "#2b2140",
    body: <DiscoverTalent />,
  },
  {
    title: "Smart Matching",
    desc: "Match the right candidates to the right opportunities using intelligent candidate matching.",
    bg: "#ff9c9c",
    num: "#7a3030",
    text: "#4a1f1f",
    body: <SmartMatching />,
  },
  {
    title: "Interview Intelligence",
    desc: "Streamline interviews, capture feedback, and make better hiring decisions with structured interview insights.",
    bg: "#ee9af0",
    num: "#7a307c",
    text: "#4a1f4c",
    body: <InterviewIntelligence />,
  },
  {
    title: "Candidate Scoring",
    desc: "Score every candidate on skills and experience so the strongest fits rise to the top.",
    bg: "#a0e8f5",
    num: "#1f5a66",
    text: "#0f3a42",
    body: <CandidateScoring />,
  },
  {
    title: "Hiring Collaboration",
    desc: "Keep recruiters and hiring teams aligned with shared feedback, communication, and decision-making tools.",
    bg: "#9af7b8",
    num: "#2a6a3f",
    text: "#0f3a1f",
    body: <HiringCollaboration />,
  },
  {
    title: "Recruitment Automation",
    desc: "Automate repetitive recruitment tasks and keep your hiring process moving.",
    bg: "#fff0a0",
    num: "#7a6a20",
    text: "#3a3205",
    body: <RecruitmentAutomation />,
  },
];

export function Features() {
  return (
    <section className="flex flex-col items-center gap-5 pb-20 text-center sm:pb-[110px]">
      <SectionTag>FEATURES</SectionTag>
      <h2 className="m-0 max-w-[680px] text-[clamp(30px,3.6vw,42px)] font-bold leading-[1.08] tracking-[-0.035em]">
        Everything You Need to Hire <span className="text-[#8b5cf6]">Better, Faster &amp; Smarter</span>
      </h2>
      <div className="mt-2 grid w-full grid-cols-1 gap-3 text-left md:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <FeatureCard
            key={f.title}
            n={String(i + 1).padStart(2, "0")}
            title={f.title}
            desc={f.desc}
            bg={f.bg}
            numColor={f.num}
            descColor={f.text}
          >
            {f.body}
          </FeatureCard>
        ))}
      </div>
    </section>
  );
}
