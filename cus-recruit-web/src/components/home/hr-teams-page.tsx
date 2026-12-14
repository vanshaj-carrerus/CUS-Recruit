"use client";

import Image from "next/image";
import Link from "next/link";

import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";

const MONO = "font-[family-name:var(--font-geist-mono)]";

const CHALLENGES = [
  { label: "Disconnected hiring activities", icon: "⇄" },
  { label: "Difficult team coordination", icon: "◎" },
  { label: "Manual recruitment updates", icon: "✎" },
];

const TOOLS = [
  {
    title: "Hiring Dashboard",
    desc: "Keep your recruitment activities organized in one workspace.",
    card: "bg-white text-[#1F1F22]",
    num: "text-[#8B5CF6]",
    body: "text-[#5E5D66]",
  },
  {
    title: "Team Management",
    desc: "Manage candidate and job information with a structured process.",
    card: "bg-[#2C2C30] text-white",
    num: "text-[#A78BFA]",
    body: "text-[#B9B8C0]",
  },
  {
    title: "Candidate Management",
    desc: "Get better visibility into your hiring activities.",
    card: "bg-[#2C2C30] text-white",
    num: "text-[#A78BFA]",
    body: "text-[#B9B8C0]",
  },
];

const PANEL = "rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(31,31,34,.10)]";

function HiringOverviewMock() {
  const bars = [28, 52, 44, 66, 56, 100, 62];
  return (
    <div className={`${PANEL} flex flex-1 flex-col gap-3`}>
      <div className="flex justify-between text-[10px] text-[#6B6A72]">
        <span>Active jobs</span>
        <span className="font-semibold text-[#6D3FE0]">+12%</span>
      </div>
      <span className="text-[28px] font-bold leading-none tracking-[-0.03em]">24</span>
      <div className="flex min-h-[150px] flex-1 items-end gap-1.5">
        {bars.map((h, i) => (
          <div
            key={i}
            className={`flex-1 rounded-t-md ${i === 5 ? "bg-[#8B5CF6]" : "bg-[#EDE9FE]"}`}
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function CandidateListMock() {
  const rows = [
    ["Ava Patel", "Product Designer", "#FB9E9E"],
    ["Leo Kim", "Frontend Engineer", "#A78BFA"],
    ["Maya Chen", "HR Specialist", "#9BE7F8"],
    ["Omar Ali", "Data Analyst", "#FEEDA0"],
  ];
  return (
    <div className={`${PANEL} flex flex-1 flex-col gap-3`}>
      <span className="text-[10px] text-[#6B6A72]">Applications</span>
      {rows.map(([n, r, c]) => (
        <div key={n} className="flex items-center gap-2.5">
          <span className="size-[22px] shrink-0 rounded-full" style={{ background: c }} />
          <div className="flex flex-col leading-tight">
            <span className="text-[10px] font-semibold">{n}</span>
            <span className="text-[8px] text-[#8A8992]">{r}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function TeamMock() {
  const rows = [
    ["Sarah M.", "Recruiter", "#A78BFA"],
    ["James R.", "Hiring Manager", "#FA9A9A"],
    ["Priya S.", "Interviewer", "#9AFDB2"],
  ];
  return (
    <div className={`${PANEL} flex min-h-[260px] flex-1 flex-col gap-3`}>
      <span className="text-[10px] text-[#6B6A72]">Team</span>
      {rows.map(([n, r, c]) => (
        <div key={n} className="flex items-center gap-2">
          <span className="size-4 shrink-0 rounded-full" style={{ background: c }} />
          <span className="flex-1 text-[10px] font-semibold">{n}</span>
          <span className="rounded bg-[#F1F0F4] px-1.5 py-0.5 text-[8px] text-[#6B6A72]">{r}</span>
        </div>
      ))}
      <div className="mt-auto flex items-center">
        {["#1F1F22", "#E9A0F5", "#9BE7F8"].map((c, i) => (
          <span
            key={c}
            className={`size-4 rounded-full border-2 border-white ${i > 0 ? "-ml-1.5" : ""}`}
            style={{ background: c }}
          />
        ))}
        <span className="ml-1 text-[8px] text-[#6B6A72]">+5</span>
      </div>
    </div>
  );
}

function PrioritiesMock() {
  const rows = [
    ["09:30", "Interview · Ava Patel", "bg-[#9BE7F8]"],
    ["11:00", "Follow-up · Leo Kim", "bg-[#EDE9FE]"],
    ["14:00", "Panel review", "bg-[#FEEDA0]"],
    ["16:30", "Offer call", "bg-[#9AFDB2]"],
  ];
  return (
    <div className={`${PANEL} flex min-h-[260px] flex-1 flex-col gap-3`}>
      <div className="flex justify-between text-[10px] text-[#6B6A72]">
        <span>Today</span>
        <span className="font-semibold text-[#1F1F22]">Tue, 14</span>
      </div>
      {rows.map(([t, l, c]) => (
        <div key={t} className="grid grid-cols-[28px_1fr] items-center gap-2">
          <span className="text-[8px] text-[#8A8992]">{t}</span>
          <span className={`rounded px-2 py-1.5 text-[8px] font-semibold ${c}`}>{l}</span>
        </div>
      ))}
    </div>
  );
}

const CARDS = [
  {
    title: "Hiring Overview",
    desc: "See active jobs and recruitment activity.",
    bg: "bg-[#A78BFA]",
    offset: false,
    mock: <HiringOverviewMock />,
  },
  {
    title: "Candidate Management",
    desc: "Keep candidate details and applications organized.",
    bg: "bg-[#FB9E9E]",
    offset: true,
    mock: <CandidateListMock />,
  },
  {
    title: "Team Coordination",
    desc: "Manage team access and responsibilities.",
    bg: "bg-[#E9A0F5]",
    offset: false,
    mock: <TeamMock />,
  },
  {
    title: "Daily Priorities",
    desc: "Keep interviews and follow-ups visible.",
    bg: "bg-[#9BE7F8]",
    offset: true,
    mock: <PrioritiesMock />,
  },
];

const STEP_PANEL = "rounded-xl bg-white p-3 shadow-[0_8px_20px_rgba(31,31,34,.12)]";

function StepMock({ n }: { n: number }) {
  if (n === 0) {
    const rows = [
      ["Design", "3 roles", 70],
      ["Engineering", "5 roles", 90],
      ["Sales", "2 roles", 45],
    ] as const;
    return (
      <div className={`${STEP_PANEL} -rotate-2`}>
        <div className="mb-2 flex justify-between text-[8px] font-semibold">
          <span>Hiring needs</span>
          <span className="text-[#FF7A3D]">04</span>
        </div>
        {rows.map(([l, r, w]) => (
          <div key={l} className="mb-1.5 flex flex-col gap-1">
            <div className="flex justify-between text-[8px]">
              <span>{l}</span>
              <span className="text-[#6B6A72]">{r}</span>
            </div>
            <div className="h-[3px] rounded-full bg-[#FFE1D3]">
              <div className="h-full rounded-full bg-[#FF9466]" style={{ width: `${w}%` }} />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (n === 1) {
    return (
      <div className={`${STEP_PANEL} rotate-2`}>
        <div className="mb-2 text-[8px] font-semibold">Open roles</div>
        <div className="grid grid-cols-3 gap-1.5">
          {["Draft", "Open", "Closed"].map((c) => (
            <div key={c} className="flex flex-col gap-1">
              <span className="text-[7px] text-[#6B6A72]">{c}</span>
              <span className="h-3 rounded bg-[#EDE9FE]" />
              <span className="h-3 rounded bg-[#EDE9FE]" />
              <span className="h-3 rounded bg-[#EDE9FE]" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (n === 2) {
    const rows = [
      ["Ava P.", "Interview", "#FB9E9E", "bg-[#DDF8E6] text-[#1E7A42]"],
      ["Leo K.", "Screening", "#A78BFA", "bg-[#DDF8E6] text-[#1E7A42]"],
      ["Maya C.", "Offer", "#9BE7F8", "bg-[#DDF8E6] text-[#1E7A42]"],
    ];
    return (
      <div className={`${STEP_PANEL} -rotate-2`}>
        <div className="mb-2 flex justify-between text-[8px] font-semibold">
          <span>Candidates</span>
          <span className="text-[#6B6A72]">128</span>
        </div>
        {rows.map(([n2, s, c, b]) => (
          <div key={n2} className="mb-1.5 flex items-center gap-1.5">
            <span className="size-3.5 rounded-full" style={{ background: c }} />
            <span className="flex-1 text-[8px] font-semibold">{n2}</span>
            <span className={`rounded px-1.5 py-0.5 text-[7px] font-semibold ${b}`}>{s}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={`${STEP_PANEL} rotate-1`}>
      <div className="flex justify-between text-[8px] font-semibold">
        <span>Team activity</span>
        <span className="text-[#E0A100]">This week</span>
      </div>
      <svg viewBox="0 0 120 40" className="my-1 h-10 w-full">
        <polyline
          points="0,34 20,26 40,30 60,16 80,20 100,10 120,14"
          fill="none"
          stroke="#E8B923"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="80" cy="20" r="2.5" fill="#1F1F22" />
      </svg>
      <div className="flex justify-between text-[7px] text-[#8A8992]">
        <span>Mon</span>
        <span>Wed</span>
        <span>Fri</span>
      </div>
    </div>
  );
}

const STEPS = [
  { title: "Review Hiring Needs", bg: "bg-[#FF9466]", dot: "#FF9466", mt: "mt-0" },
  { title: "Organize Open Roles", bg: "bg-[#A3A3F7]", dot: "#A3A3F7", mt: "lg:mt-3" },
  { title: "Manage Candidates", bg: "bg-[#9CFCB4]", dot: "#9CFCB4", mt: "lg:mt-6" },
  { title: "Monitor Team Activity", bg: "bg-[#FEEDA0]", dot: "#FEEDA0", mt: "lg:mt-9" },
];

export function HRTeamsPage() {
  return (
    <div className="min-h-screen bg-[#F6F5F8] text-[#1F1F22] antialiased">
      <LandingNavbar />
      <div className="px-6 sm:px-10 lg:px-14">
        <main className="laptop-fit mx-auto flex w-full max-w-[1428px] flex-col gap-[clamp(64px,8vw,112px)] pb-12 pt-12">
        {/* Hero */}
        <section className="grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-7">
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/" className="text-sm font-medium text-[#8B5CF6]">
                ← All Solutions
              </Link>
              <span className={`${MONO} rounded-full bg-[#1F1F22] px-3 py-1.5 text-[11px] tracking-[0.08em] text-white`}>
                SOLUTIONS / 02
              </span>
            </div>
            <h1 className="text-[clamp(44px,6vw,76px)] font-semibold leading-none tracking-[-0.035em] [text-wrap:balance]">
              Give your HR team a better way to <span className="text-[#8B5CF6]">manage hiring</span>
            </h1>
            <p className="max-w-[460px] text-lg leading-normal text-[#5E5D66]">
              Organize recruitment activities, manage candidate applications and keep your hiring team
              aligned from one platform.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#hr-teams"
                className="rounded-full bg-[#8B5CF6] px-6 py-3.5 text-[15px] font-medium text-white transition hover:bg-[#6D3FE0]"
              >
                Explore Solution ↓
              </a>
              <Link
                href="/book-a-demo"
                className="rounded-full border-[1.5px] border-[#1F1F22] px-6 py-3 text-[15px] font-medium transition hover:bg-[#1F1F22] hover:text-white"
              >
                Book a Demo
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-5 rounded-[28px] bg-[#8B5CF6] p-7 text-white">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className={`${MONO} text-[11px] tracking-[0.1em] opacity-85`}>THE CUS RECRUIT SOLUTION</div>
                <div className="mt-1.5 text-[26px] font-semibold leading-[1.1] tracking-[-0.02em]">
                  HR Teams,
                  <br />
                  made simpler.
                </div>
              </div>
              <Link href="/book-a-demo" className="rounded-full bg-white px-[18px] py-2 text-[13px] font-medium text-[#1F1F22]">
                Get Started →
              </Link>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#F4F0FF]">
              <Image
                src="/product/dashboard-preview.png"
                alt="CUS Recruit dashboard"
                fill
                sizes="(max-width: 1024px) 100vw, 600px"
                className="object-cover object-top"
                priority
              />
            </div>
            <p className="text-sm leading-normal opacity-90">
              Centralize hiring workflows and make everyday recruitment easier to manage.
            </p>
            <div className="flex flex-wrap gap-2 text-[13px] font-medium">
              {["Centralized hiring workspace", "Better team visibility", "Organized recruitment workflows"].map((t) => (
                <span key={t} className="rounded-full bg-white/[0.18] px-3 py-[7px]">
                  ✓ {t}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Challenge */}
        <section className="-my-4 grid items-center gap-8 border-y border-[#E7E5EC] py-12 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <div className={`${MONO} text-xs font-semibold tracking-[0.08em] text-[#8B5CF6]`}>● THE CHALLENGE</div>
            <h2 className="mt-2.5 text-[34px] font-semibold leading-[1.05] tracking-[-0.03em]">
              Hiring shouldn&apos;t feel <span className="text-[#8B5CF6]">complicated.</span>
            </h2>
            <p className="mt-3 max-w-[300px] text-sm leading-normal text-[#5E5D66]">
              HR teams need better visibility and coordination to manage multiple open positions and
              candidate activities.
            </p>
          </div>
          {CHALLENGES.map((c) => (
            <div key={c.label} className="flex items-center gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EDE9FE] text-lg text-[#8B5CF6]">
                {c.icon}
              </span>
              <span className="text-sm font-medium">{c.label}</span>
            </div>
          ))}
        </section>

        {/* Capabilities */}
        <section id="hr-teams" className="grid scroll-mt-28 items-start gap-14 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-6 lg:pt-4">
            <span className={`${MONO} rounded-full bg-[#1F1F22] px-3 py-1.5 text-[11px] tracking-[0.08em] text-white`}>
              FOR HR TEAMS
            </span>
            <h2 className="text-[clamp(30px,3.4vw,42px)] font-semibold leading-[1.08] tracking-[-0.03em] [text-wrap:pretty]">
              <span className="text-[#8B5CF6]">Keep everyday recruitment work</span> connected.
            </h2>
            <p className="max-w-[440px] text-[15px] leading-normal text-[#5E5D66]">
              Give HR teams a shared view of the work that needs attention, from open positions to
              candidate progress and team activity.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {CARDS.map((c) => (
              <div
                key={c.title}
                className={`flex flex-col gap-3.5 rounded-[22px] p-[18px] text-[#1F1F22] ${c.bg} ${c.offset ? "mt-10" : ""}`}
              >
                <div className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold">{c.title}</span>
                  <span className="text-[10px] leading-[1.4]">{c.desc}</span>
                </div>
                {c.mock}
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="flex flex-col gap-12 rounded-[32px] bg-[#1F1F22] p-[clamp(28px,4vw,64px)] text-white">
          <div className="grid items-end gap-8 lg:grid-cols-2">
            <div className="flex flex-col items-start gap-5">
              <span className={`${MONO} rounded-full bg-[#8B5CF6] px-3 py-1.5 text-[11px] tracking-[0.08em]`}>
                HOW IT WORKS FOR HR TEAMS
              </span>
              <h2 className="text-[clamp(34px,4.4vw,56px)] font-semibold leading-[1.02] tracking-[-0.035em] [text-wrap:balance]">
                Give your HR team a clear <span className="text-[#A78BFA]">hiring rhythm</span>.
              </h2>
            </div>
            <p className="max-w-[420px] text-sm leading-normal text-[#B9B8C0] lg:justify-self-end">
              Plan recruitment activity, keep candidate work organized and maintain visibility across the
              team&apos;s priorities.
            </p>
          </div>

          <div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <div key={s.title} className="flex flex-col gap-5">
                <div className={`${MONO} flex items-center gap-3 text-[10px] tracking-[0.1em] text-[#9A99A3]`}>
                  <span className="size-1.5 rounded-full" style={{ background: s.dot }} />
                  <span>STEP 0{i + 1}</span>
                  <span className="h-px flex-1 bg-[#3A3A40]" />
                </div>
                <div
                  className={`flex min-h-[240px] flex-col justify-between gap-6 rounded-3xl p-4 text-[#1F1F22] ${s.bg} ${s.mt}`}
                >
                  <StepMock n={i} />
                  <div className="flex items-end justify-between gap-3">
                    <span className="max-w-[110px] text-[20px] font-semibold leading-[1.1] tracking-[-0.02em]">
                      {s.title}
                    </span>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1F1F22] text-white">
                      →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* What you get */}
        <section className="grid items-center gap-10 rounded-[32px] bg-[#1F1F22] p-[clamp(28px,5vw,56px)] text-white lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col items-start gap-5">
            <span className={`${MONO} rounded-full bg-[#8B5CF6] px-3 py-1.5 text-[11px] tracking-[0.08em]`}>
              WHAT YOU GET
            </span>
            <h2 className="text-[clamp(30px,3.4vw,44px)] font-medium leading-[1.08] tracking-[-0.03em]">
              Tools to support your hiring needs.
            </h2>
            <p className="text-[13px] leading-normal text-[#B5B5B5]">
              Explore the CUS Recruit capabilities that support this solution.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {TOOLS.map((t, i) => (
              <div key={t.title} className={`flex min-h-[170px] flex-col gap-2.5 rounded-[14px] p-5 ${t.card}`}>
                <span className={`${MONO} text-[10px] font-semibold ${t.num}`}>0{i + 1}</span>
                <span className="text-[15px] font-semibold">{t.title}</span>
                <span className={`text-xs leading-normal ${t.body}`}>{t.desc}</span>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="-mt-6 flex flex-wrap items-center justify-between gap-8 rounded-[32px] bg-[#8B5CF6] p-[clamp(32px,5vw,64px)] text-white">
          <div className="flex max-w-[620px] flex-col gap-3.5">
            <span className={`${MONO} text-[11px] tracking-[0.1em]`}>CUS RECRUIT DASHBOARD</span>
            <h2 className="text-[clamp(30px,3.6vw,48px)] font-semibold leading-[1.05] tracking-[-0.03em]">
              See your hiring activity in one place.
            </h2>
            <p className="text-sm leading-normal opacity-90">
              Explore the CUS Recruit dashboard to see how jobs, candidates and team activity come together.
            </p>
          </div>
          <Link
            href="/book-a-demo"
            className="rounded-full bg-[#1F1F22] px-7 py-4 text-[15px] font-medium text-white transition hover:bg-black"
          >
            Explore CUS Recruit →
          </Link>
        </section>

        <div className="-mt-12 flex justify-between gap-3">
          <Link
            href="/solutions/talent-acquisition"
            className="rounded-full border-[1.5px] border-[#1F1F22] px-[22px] py-3 text-sm font-medium transition hover:bg-[#1F1F22] hover:text-white"
          >
            ← Previous
          </Link>
          <Link
            href="/solutions/startup"
            className="rounded-full border-[1.5px] border-[#1F1F22] px-[22px] py-3 text-sm font-medium transition hover:bg-[#1F1F22] hover:text-white"
          >
            Next Solution →
          </Link>
        </div>
      </main>
      </div>
      <LandingFooter />
    </div>
  );
}
