"use client";

import { useEffect, useState, type ReactNode } from "react";

import {
  Avatar,
  AvatarStack,
  CardLabel,
  Chip,
  FloatCard,
  LiveDot,
  MeterRow,
  NameBlock,
  Ring,
  SectionTag,
} from "./ui";

/* ── Scenes ───────────────────────────────────────────────────────── */

function AttractScene() {
  return (
    <>
      <FloatCard className="left-0 top-2.5 w-[250px]">
        <div className="flex flex-col gap-2.5 p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-[30px] w-[30px] items-center justify-center rounded-lg bg-[#1c1a22] text-xs font-extrabold text-white">
              N
            </span>
            <NameBlock name="Senior Designer" sub="Northwind · Remote" nameClass="text-[13px]" />
            <Chip bg="#e0702d" color="#fff">Hiring</Chip>
          </div>
          <div className="flex flex-wrap gap-[5px]">
            <Chip bg="#fff1e8" color="#a8501d">Full-time</Chip>
            <Chip bg="#fff1e8" color="#a8501d">$140–160k</Chip>
            <Chip bg="#f1eff5" color="#55516a">Figma</Chip>
          </div>
          <div className="flex items-center justify-between border-t border-[#f1eff5] pt-2.5">
            <AvatarStack people={[["AK", "#5b52e0"], ["JS", "#d77ae0"], ["RL", "#2a9a55"], ["+", "#1c1a22"]]} />
            <span className="rounded-[7px] bg-[#1c1a22] px-3 py-1.5 text-[10px] font-bold text-white">Apply</span>
          </div>
        </div>
      </FloatCard>
      <FloatCard className="right-0 top-0 w-[170px]">
        <div className="flex flex-col gap-[7px] p-3">
          <CardLabel>Top sources</CardLabel>
          <MeterRow label="LinkedIn" value={62} color="#e0702d" />
          <MeterRow label="Referrals" value={24} color="#ffb38a" />
          <MeterRow label="Career site" value={14} color="#ffd9c2" />
        </div>
      </FloatCard>
      <FloatCard className="bottom-0 right-3.5 w-[150px]">
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <span className="text-xl font-extrabold tracking-[-0.03em]">128</span>
          <div className="flex flex-col gap-px text-[9px] font-bold">
            <span>Applicants</span>
            <span className="text-[#2a9a55]">+24 this week</span>
          </div>
        </div>
      </FloatCard>
      <div className="absolute bottom-1.5 left-[30px] flex items-center gap-1.5 rounded-full bg-[#1c1a22] px-3 py-1.5 text-[9px] font-bold text-white shadow-[0_10px_24px_rgba(28,26,34,0.2)]">
        <LiveDot />
        Posted to 6 job boards
      </div>
    </>
  );
}

function EngageScene() {
  return (
    <>
      <FloatCard className="left-0 top-0 w-[260px]">
        <div className="flex flex-col gap-[9px] p-3">
          <div className="flex items-center gap-2 border-b border-[#f1eff5] pb-[9px]">
            <Avatar initials="PS" bg="#d77ae0" size={26} />
            <NameBlock name="Priya Shah" sub="● Online" subClass="text-[9px] font-bold text-[#2a9a55]" />
            <Chip bg="#ecebfd" color="#3d36a8">Product Lead</Chip>
          </div>
          <span className="max-w-[80%] self-start rounded-[10px_10px_10px_2px] bg-[#f1eff5] px-2.5 py-[7px] text-[10px] leading-[1.4]">
            Hi Priya, loved your portfolio. Free for a call Thursday?
          </span>
          <span className="max-w-[70%] self-end rounded-[10px_10px_2px_10px] bg-[#5b52e0] px-2.5 py-[7px] text-[10px] leading-[1.4] text-white">
            Yes! 3 PM works great.
          </span>
          <span className="flex gap-[3px] self-start rounded-full bg-[#f1eff5] px-[9px] py-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-[5px] w-[5px] rounded-full bg-[#a4a1ad]" />
            ))}
          </span>
        </div>
      </FloatCard>
      <FloatCard className="right-0 top-6 w-[150px] overflow-hidden">
        <div className="flex items-center justify-between bg-[#5b52e0] px-3 py-2 text-white">
          <span className="text-[9px] font-extrabold tracking-[0.06em]">THU</span>
          <span className="text-base font-extrabold">14</span>
        </div>
        <div className="flex flex-col gap-1 px-3 py-2.5">
          <span className="text-[11px] font-extrabold">Intro call</span>
          <span className="text-[9px] text-[#8e8a9c]">3:00 – 3:30 PM</span>
          <span className="mt-1 self-start">
            <Chip bg="#e6fbee" color="#1f7a44">✓ Booked</Chip>
          </span>
        </div>
      </FloatCard>
      <FloatCard className="bottom-0 right-6 w-[170px]">
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <Ring value={68} color="#5b52e0" size={40} inner={28}>
            <span className="text-[10px]">68%</span>
          </Ring>
          <NameBlock name="Reply rate" sub="Across 42 threads" nameClass="text-[10px]" />
        </div>
      </FloatCard>
    </>
  );
}

function HireScene() {
  return (
    <>
      <FloatCard className="left-0 top-0 w-[250px]">
        <div className="flex flex-col gap-2.5 p-3.5">
          <div className="flex items-center gap-2.5">
            <Avatar initials="MC" bg="#a78bfa" size={34} fontSize={13} />
            <NameBlock name="Maya Chen" sub="Frontend Engineer · 6 yrs" nameClass="text-xs" />
            <Ring value={92} color="#1f9a54" size={46} inner={34}>
              <span className="text-xs">92</span>
            </Ring>
          </div>
          <CardLabel>Scorecard</CardLabel>
          <MeterRow label="Technical" value={94} color="#1f9a54" />
          <MeterRow label="Culture" value={88} color="#6fd39a" />
          <MeterRow label="Comms" value={90} color="#a78bfa" />
        </div>
      </FloatCard>
      <FloatCard className="right-0 top-2.5 w-[150px]">
        <div className="flex flex-col gap-2 p-3">
          <CardLabel>Panel</CardLabel>
          <AvatarStack size={24} overlap={8} people={[["DK", "#5b52e0"], ["LM", "#e0702d"], ["TR", "#d77ae0"]]} />
          <div className="flex gap-[3px] text-xs text-[#f5b301]">★★★★★</div>
          <span className="text-[9px] font-bold">3 of 3 say hire</span>
        </div>
      </FloatCard>
      <div className="absolute bottom-1.5 right-[30px] flex items-center gap-2 rounded-full bg-[#1f9a54] px-3.5 py-2 text-[10px] font-extrabold text-white shadow-[0_12px_26px_rgba(31,154,84,0.35)]">
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[9px] text-[#1f9a54]">✓</span>
        Offer sent
      </div>
    </>
  );
}

const BARCODE = [2, 1, 1, 1, 3, 1, 1, 1, 2, 1, 1, 1, 1, 1, 3, 1, 2, 1, 1, 1, 2, 1, 1, 1, 3];

const MILESTONES = [
  { day: "Day 1", what: "Setup", state: "done" },
  { day: "Day 3", what: "Buddy", state: "done" },
  { day: "Week 2", what: "Ship PR", state: "current" },
  { day: "Day 30", what: "Review", state: "todo" },
] as const;

function OnboardScene() {
  return (
    <>
      {/* Staff badge on a lanyard */}
      <FloatCard className="left-1.5 top-[22px] w-[132px] -rotate-6">
        <div className="absolute -top-[22px] left-1/2 h-[26px] w-0.5 -translate-x-1/2 bg-[#1c1a22]" />
        <div className="absolute -top-1.5 left-1/2 h-2.5 w-[30px] -translate-x-1/2 rounded bg-[#1c1a22]" />
        <div className="overflow-hidden rounded-[14px]">
          <div className="flex items-center justify-between bg-[#1c1a22] px-3 pb-[26px] pt-2.5 text-white">
            <span className="text-[9px] font-extrabold tracking-[0.1em]">NORTHWIND</span>
            <span className="text-[8px] font-bold text-[#f5d66b]">STAFF</span>
          </div>
          <div className="-mt-5 flex flex-col items-center gap-1 px-3 pb-3">
            <Avatar initials="MC" bg="#a78bfa" size={42} fontSize={16} />
            <span className="text-[11px] font-extrabold">Maya Chen</span>
            <span className="text-[8px] text-[#8e8a9c]">Frontend Engineer</span>
            <div className="mt-1 flex h-3.5 items-stretch gap-0.5">
              {BARCODE.map((w, i) => (
                <span key={i} style={{ width: w, background: i % 2 ? "transparent" : "#1c1a22" }} />
              ))}
            </div>
          </div>
        </div>
      </FloatCard>

      <FloatCard className="left-[150px] right-0 top-0">
        <div className="flex flex-col gap-2.5 px-3 pb-2.5 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold">First 30 days</span>
            <Chip bg="#c99a10" color="#fff">On track</Chip>
          </div>
          <div className="relative flex">
            <span className="absolute left-[12%] right-[12%] top-2.5 h-0.5 bg-[#ece9f1]" />
            <span className="absolute left-[12%] top-2.5 h-0.5 w-[38%] bg-[#c99a10]" />
            {MILESTONES.map((m) => (
              <div key={m.day} className="relative z-[1] flex flex-1 flex-col items-center gap-[5px]">
                {m.state === "done" ? (
                  <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#c99a10] text-[10px] font-extrabold text-white">
                    ✓
                  </span>
                ) : m.state === "current" ? (
                  <span className="h-[22px] w-[22px] rounded-full border-[3px] border-[#c99a10] bg-white shadow-[0_0_0_5px_rgba(201,154,16,0.18)]" />
                ) : (
                  <span className="h-[22px] w-[22px] rounded-full border-2 border-[#dcd9e3] bg-white" />
                )}
                <span className={`text-[9px] font-extrabold ${m.state === "todo" ? "text-[#a4a1ad]" : ""}`}>{m.day}</span>
                <span className="whitespace-nowrap text-[8px] text-[#8e8a9c]">{m.what}</span>
              </div>
            ))}
          </div>
        </div>
      </FloatCard>

      <FloatCard className="bottom-0 left-[150px] w-[150px]">
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px] bg-[#fff6d6]">
            <span className="relative h-3.5 w-[18px] rounded-[3px] bg-[#c99a10]">
              <span className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[#fff6d6]" />
            </span>
          </span>
          <NameBlock name="Welcome kit" sub="Delivered" nameClass="text-[10px]" subClass="text-[9px] font-bold text-[#2a9a55]" />
        </div>
      </FloatCard>

      <FloatCard className="bottom-0 right-0 w-[120px]">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <Ring value={75} color="#c99a10" track="#f5f0d6" size={38} inner={28}>
            <span className="text-[10px]">75%</span>
          </Ring>
          <div className="flex flex-col gap-px">
            <CardLabel>Ready</CardLabel>
            <AvatarStack size={18} overlap={6} people={[["DK", "#5b52e0"], ["LM", "#e0702d"]]} />
          </div>
        </div>
      </FloatCard>
    </>
  );
}

/* ── Section ──────────────────────────────────────────────────────── */

const STEPS: { title: string; head: string; desc: string; bg: string; fg: string; scene: ReactNode }[] = [
  {
    title: "Attract",
    head: "Who’s hiring?",
    desc: "Reach the right candidates with smarter sourcing, engaging job opportunities, and a seamless application experience.",
    bg: "#ff9f6e",
    fg: "#3a1a0a",
    scene: <AttractScene />,
  },
  {
    title: "Engage",
    head: "Build meaningful connections.",
    desc: "Keep candidates engaged with personalized communication, automated follow-ups, and a better recruitment experience.",
    bg: "#a5a0f5",
    fg: "#1f1a5a",
    scene: <EngageScene />,
  },
  {
    title: "Hire",
    head: "Make confident hiring decisions.",
    desc: "Collaborate with your team, evaluate candidates faster, and identify the right talent with powerful hiring tools.",
    bg: "#9af7b8",
    fg: "#0f3a1f",
    scene: <HireScene />,
  },
  {
    title: "Onboard",
    head: "Start every new hire strong.",
    desc: "Give new hires a smooth, structured onboarding experience that helps them become productive from day one.",
    bg: "#fff0a0",
    fg: "#3a3205",
    scene: <OnboardScene />,
  },
];

const TICK_MS = 60;
const TICK_STEP = 0.012; // ≈ 5s per step

export function Journey() {
  const [{ step, t }, setState] = useState({ step: 0, t: 0 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setState((s) =>
        s.t >= 1 ? { step: (s.step + 1) % STEPS.length, t: 0 } : { step: s.step, t: Math.min(1, s.t + TICK_STEP) },
      );
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);

  const cur = STEPS[step];
  const n = String(step + 1).padStart(2, "0");

  return (
    <section
      id="journey"
      className="home-dots mb-20 flex flex-col gap-10 overflow-hidden rounded-[32px] p-[clamp(20px,4vw,56px)] sm:mb-[110px]"
    >
      <div className="flex flex-col items-center gap-3.5 text-center">
        <SectionTag tone="violet">RECRUITMENT JOURNEY</SectionTag>
        <h2 className="m-0 max-w-[760px] text-[clamp(34px,4.6vw,56px)] font-bold leading-[1.02] tracking-[-0.04em]">
          The world&apos;s growing companies use <span className="text-[#8b5cf6]">CUS Recruit.</span>
        </h2>
        <p className="m-0 max-w-[440px] text-[15px] leading-[1.6] text-[#55516a]">
          The all-in-one recruitment platform that gives your team everything you need to attract, hire, and build
          high-performing teams.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4" role="tablist" aria-label="Recruitment journey">
        {STEPS.map((s, i) => {
          const fill = i < step ? 100 : i === step ? t * 100 : 0;
          return (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === step}
              onClick={() => setState({ step: i, t: 0 })}
              className="flex cursor-pointer flex-col gap-3.5 text-left"
            >
              <span className="block h-1 overflow-hidden rounded-full bg-[#e4e0ee]">
                <span className="block h-1 rounded-full" style={{ width: `${fill}%`, background: s.bg }} />
              </span>
              <span
                className="text-[22px] font-bold tracking-[-0.02em] transition-colors duration-300"
                style={{ color: i === step ? "#1c1a22" : "#a4a1ad" }}
              >
                {s.title}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-10">
        <div className="flex flex-[1_1_280px] flex-col items-start gap-4">
          <span className="home-mono flex flex-col gap-0.5" style={{ color: cur.fg }}>
            <span className="text-[11px] tracking-[0.16em]">STEP</span>
            <span className="text-[22px] font-medium tracking-[0.02em]">{n} / 04</span>
          </span>
          <span className="text-[clamp(40px,5vw,64px)] font-bold leading-none tracking-[-0.045em]">{cur.title}</span>
          <span className="text-xl font-bold tracking-[-0.01em]" style={{ color: cur.fg }}>
            {cur.head}
          </span>
          <p className="m-0 max-w-[420px] text-[15px] leading-[1.65] text-[#55516a]">{cur.desc}</p>
        </div>
        <div
          className="relative flex aspect-video min-h-[300px] min-w-0 flex-[1.9_1_460px] items-center justify-center overflow-hidden rounded-[28px] transition-[background] duration-[400ms]"
          style={{ background: cur.bg }}
        >
          <span className="pointer-events-none absolute -bottom-10 -right-2.5 text-[150px] font-extrabold leading-none tracking-[-0.08em] text-white/20 sm:text-[220px]">
            {n}
          </span>
          <div className="relative z-[1] h-[230px] w-[440px] shrink-0 scale-[0.68] min-[480px]:scale-[0.85] md:scale-100">
            {cur.scene}
          </div>
        </div>
      </div>
    </section>
  );
}
