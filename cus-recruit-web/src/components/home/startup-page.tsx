"use client";

import Link from "next/link";

import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { manrope, MONO } from "@/components/home/landing/product-ui";

const CHALLENGES = [
  "Unstructured recruitment process",
  "Growing number of applications",
  "Limited recruitment resources",
];

const TOOLS = [
  {
    title: "Job Management",
    desc: "Keep your recruitment activities organized in one workspace.",
    href: "/product/job-management",
    card: "bg-white text-[#232323]",
    num: "text-[#8B5CF6]",
    body: "text-[#6B6874]",
    link: "text-[#8B5CF6]",
  },
  {
    title: "Candidate Management",
    desc: "Manage candidate and job information with a structured process.",
    href: "/product/candidate-manager",
    card: "bg-[#8B5CF6] text-white",
    num: "text-[#F1EBFF]",
    body: "text-[#F1EBFF]",
    link: "text-white",
  },
  {
    title: "Hiring Dashboard",
    desc: "Get better visibility into your hiring activities.",
    href: "/product/recruitment-analytics",
    card: "bg-white text-[#232323]",
    num: "text-[#8B5CF6]",
    body: "text-[#6B6874]",
    link: "text-[#8B5CF6]",
  },
];

const PANEL = "mx-[7px] flex flex-col rounded-[14px] bg-white p-3.5";

/* ---------- Hero dashboard mock ---------- */
function HeroDashboard() {
  const stats = [
    ["Open Roles", "12", "bg-[#A896F8]"],
    ["Applicants", "248", "bg-[#FF9C9C]"],
    ["Interviews", "18", "bg-[#8EE6FB]"],
  ];
  const rows = [
    ["#A896F8", "Interview", "bg-[#EDE6FF] text-[#6D3FE0]"],
    ["#E89BF5", "Screening", "bg-[#FFEDA3] text-[#8A6A00]"],
    ["#8EE6FB", "Offer", "bg-[#DDF8E6] text-[#1E7A42]"],
  ];
  const bars = [100, 62, 36, 16];
  return (
    <div className="flex h-full min-h-[320px] overflow-hidden rounded-2xl bg-[#232323]">
      <div className="flex w-[7%] min-w-9 flex-col items-center gap-3 py-3">
        <span className="size-3.5 rounded bg-[#8B5CF6]" />
        <span className="h-[3px] w-3 rounded bg-[#555]" />
        <span className="h-[3px] w-3 rounded bg-[#555]" />
        <span className="h-[3px] w-3 rounded bg-[#555]" />
      </div>
      <div className="m-2 ml-0 flex flex-1 flex-col gap-3 rounded-xl bg-[#F6F5F8] p-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold">Hiring Overview</span>
          <span className="rounded-full bg-[#8B5CF6] px-2 py-0.5 text-[8px] font-bold text-white">+ New Job</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {stats.map(([l, v, c]) => (
            <div key={l} className={`flex flex-col gap-1 rounded-lg p-2.5 ${c}`}>
              <span className="text-[8px] font-medium">{l}</span>
              <span className="text-lg font-extrabold leading-none">{v}</span>
            </div>
          ))}
        </div>
        <div className="grid flex-1 grid-cols-[1.4fr_1fr] gap-2">
          <div className="flex flex-col gap-2.5 rounded-lg bg-white p-3">
            <span className="text-[9px] font-bold">Recent Applicants</span>
            {rows.map(([c, b, bc], i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="size-3.5 shrink-0 rounded-full" style={{ background: c }} />
                <span className="flex flex-1 flex-col gap-[3px]">
                  <span className="h-[5px] w-3/5 rounded-full bg-[#232323]" />
                  <span className="h-1 w-2/5 rounded-full bg-[#D9D8DE]" />
                </span>
                <span className={`rounded-full px-1.5 py-0.5 text-[7px] font-bold ${bc}`}>{b}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2 rounded-lg bg-white p-3">
            <span className="text-[9px] font-bold">Pipeline</span>
            <div className="flex flex-1 items-end gap-1.5">
              {bars.map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t"
                  style={{ height: `${h}%`, background: ["#8B5CF6", "#A896F8", "#C9BCFA", "#E9E3FD"][i] }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Capability mockups ---------- */
function JobSetupMock() {
  return (
    <div className={PANEL}>
      <span className="text-[13px] font-semibold">New Job Opening</span>
      <span className="mt-2.5 text-[9px] text-[#8A8992]">Job title</span>
      <span className="mt-1 rounded-lg border border-[#E8E6EE] px-2.5 py-1.5 text-[11px]">Product Designer</span>
      <div className="mt-2.5 flex gap-1.5">
        <span className="rounded-full bg-[#EDE6FF] px-2.5 py-1 text-[10px] font-medium text-[#6D3FE0]">Full-time</span>
        <span className="rounded-full bg-[#EDE6FF] px-2.5 py-1 text-[10px] font-medium text-[#6D3FE0]">Remote</span>
      </div>
      <span className="mt-2.5 self-start rounded-full bg-[#232323] px-3 py-1.5 text-[10px] font-bold text-white">
        + Create Job
      </span>
    </div>
  );
}

function ApplicantsMock() {
  const dots = ["#A896F8", "#8EE6FB", "#E89BF5", "#FFEDA3"];
  return (
    <div className={PANEL}>
      <span className="text-[13px] font-semibold">All Applicants</span>
      <div className="mt-2.5 flex flex-col gap-2.5">
        {dots.map((c, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <span className="size-[22px] shrink-0 rounded-full" style={{ background: c }} />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="h-1.5 rounded-full bg-[#232323]" style={{ width: `${[80, 68, 72, 64][i]}%` }} />
              <span className="h-1.5 w-2/5 rounded-full bg-[#ECEAF1]" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StagesMock() {
  const rows = [
    ["Applied", 100, "#A896F8"],
    ["Screening", 70, "#FF9C9C"],
    ["Interview", 45, "#8EE6FB"],
    ["Offer", 20, "#9BFFB3"],
  ] as const;
  return (
    <div className={PANEL}>
      <span className="text-[13px] font-semibold">Hiring Stages</span>
      <div className="mt-2 flex flex-col gap-2.5">
        {rows.map(([l, w, c]) => (
          <div key={l} className="flex flex-col gap-1.5">
            <span className="text-[9px] font-medium text-[#232323]">{l}</span>
            <span className="h-2 rounded-full" style={{ width: `${w}%`, background: c }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function TeamVisibilityMock() {
  const bars = [25, 40, 32, 55, 70, 90];
  return (
    <div className={PANEL}>
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold">Team Activity</span>
        <span className="rounded-full bg-[#232323] px-2 py-1 text-[9px] font-bold text-white">+24%</span>
      </div>
      <div className="mt-3 flex h-20 items-end gap-1.5">
        {bars.map((h, i) => (
          <div key={i} className="flex-1 rounded-t bg-[#8B5CF6]" style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="mt-2 flex items-center">
        {["#A896F8", "#FF9C9C", "#E89BF5", "#232323"].map((c, i) => (
          <span
            key={c}
            className={`size-4 rounded-full border-2 border-white ${i > 0 ? "-ml-1.5" : ""}`}
            style={{ background: c }}
          />
        ))}
      </div>
    </div>
  );
}

const CARDS = [
  {
    title: "Simple Job Setup",
    desc: "Create and manage openings without extra complexity.",
    bg: "bg-[#A896F8]",
    offset: false,
    mock: <JobSetupMock />,
  },
  {
    title: "Centralized Applicants",
    desc: "Keep candidate information in one workspace.",
    bg: "bg-[#FF9C9C]",
    offset: true,
    mock: <ApplicantsMock />,
  },
  {
    title: "Clear Hiring Stages",
    desc: "Follow applications through a consistent process.",
    bg: "bg-[#E89BF5]",
    offset: false,
    mock: <StagesMock />,
  },
  {
    title: "Growing Team Visibility",
    desc: "See hiring activity as your business expands.",
    bg: "bg-[#8EE6FB]",
    offset: true,
    mock: <TeamVisibilityMock />,
  },
];

/* ---------- Step mockups (staircase) ---------- */
const STEP_PANEL = "rounded-xl bg-white p-3 shadow-[0_8px_20px_rgba(35,35,35,.14)]";

function StepMock({ n }: { n: number }) {
  if (n === 0) {
    return (
      <div className={`${STEP_PANEL} flex flex-col gap-2`}>
        <span className="text-[11px] font-semibold">New Role</span>
        <span className="h-[7px] w-[75%] rounded-full bg-[#E8E6EE]" />
        <span className="h-[7px] w-[55%] rounded-full bg-[#E8E6EE]" />
        <span className="mt-1 self-start rounded-full bg-[#232323] px-2.5 py-1.5 text-[10px] font-bold text-white">
          + Create
        </span>
      </div>
    );
  }
  if (n === 1) {
    return (
      <div className={`${STEP_PANEL} flex flex-col gap-2`}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold">Product Designer</span>
          <span className="rounded-full bg-[#8B5CF6] px-2 py-1 text-[9px] font-bold text-white">LIVE</span>
        </div>
        <span className="h-[7px] w-[65%] rounded-full bg-[#E8E6EE]" />
        <span className="h-[7px] w-[42%] rounded-full bg-[#E8E6EE]" />
      </div>
    );
  }
  if (n === 2) {
    return (
      <div className={`${STEP_PANEL} flex flex-col gap-2.5`}>
        {[["#A896F8", "65%"], ["#FF9C9C", "50%"], ["#8EE6FB", "57%"]].map(([c, w]) => (
          <div key={c} className="flex items-center gap-2">
            <span className="size-[18px] shrink-0 rounded-full" style={{ background: c }} />
            <span className="h-[7px] rounded-full bg-[#E8E6EE]" style={{ width: w }} />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={`${STEP_PANEL} flex flex-col gap-2`}>
      <div className="flex h-[60px] items-end gap-2">
        {[30, 45, 60, 80, 100].map((h, i) => (
          <div key={i} className="flex-1 rounded bg-[#8B5CF6]" style={{ height: `${h}%` }} />
        ))}
      </div>
      <span className="text-[10px] font-medium text-[#232323]">Team +5</span>
    </div>
  );
}

const STEPS = [
  { title: "Set Up a Role", bg: "bg-[#FF9466]", inner: "bg-[#FFBC9C]", mt: "lg:mt-[180px]" },
  { title: "Publish the Opening", bg: "bg-[#A3A0F7]", inner: "bg-[#C6C4FA]", mt: "lg:mt-[120px]" },
  { title: "Organize Applicants", bg: "bg-[#9BFFB3]", inner: "bg-[#C4FFD2]", mt: "lg:mt-[60px]" },
  { title: "Grow Your Team", bg: "bg-[#FFEDA3]", inner: "bg-[#FFF3C4]", mt: "lg:mt-0" },
];

export function StartupPage() {
  return (
    <div className="min-h-screen bg-[#F6F5F8] text-[#232323] antialiased">
      <LandingNavbar />
      <div className="px-6 sm:px-10 lg:px-14">
        <main className="mx-auto flex w-full max-w-[1428px] flex-col gap-9 pb-12 pt-12">
        {/* Hero */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-12 rounded-[28px] border border-[#E8E6EE] bg-white p-[clamp(28px,4vw,56px)]">
            <div className="flex flex-col items-start gap-6">
              <Link
              href="/"
              aria-label="Back to home"
              className={`${MONO} self-start whitespace-nowrap rounded-full bg-[#1F1F22] px-3 py-1.5 text-[11px] font-bold tracking-[0.08em] text-white transition hover:bg-[#8B5CF6]`}
            >
              SOLUTIONS / STARTUP &amp; GROWING BUSINESSES
            </Link>
              <h1 className="max-w-[560px] text-[clamp(44px,5.8vw,82px)] font-semibold leading-none tracking-[-0.04em] [text-wrap:balance]">
                Build your team. <span className="text-[#8B5CF6]">Scale your hiring</span>
              </h1>
              <p className="max-w-[440px] text-lg leading-[1.55] text-[#6B6874] [text-wrap:pretty]">
                Create a structured recruitment process as your business grows.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#startup"
                  className="rounded-xl bg-[#8B5CF6] px-6 py-[15px] text-[15px] font-bold text-white transition hover:bg-[#6D3FE0]"
                >
                  Explore Solution ↓
                </a>
                <Link
                  href="/book-a-demo"
                  className="rounded-xl border-[1.5px] border-[#232323] bg-white px-6 py-3.5 text-[15px] font-bold transition hover:bg-[#232323] hover:text-white"
                >
                  Book a Demo
                </Link>
              </div>
            </div>
          </div>
          <div className="flex min-h-[360px] flex-col rounded-[28px] bg-[#8B5CF6] p-[clamp(16px,3vw,44px)] lg:min-h-[600px]">
            <HeroDashboard />
          </div>
        </section>

        {/* Challenge */}
        <section className="grid items-center gap-8 rounded-[28px] bg-[#232323] px-[clamp(28px,4vw,56px)] py-[clamp(28px,4vw,52px)] text-white md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div className="flex flex-col gap-2.5">
            <span className="text-[11px] font-bold tracking-[0.1em] text-[#A896F8]">● THE CHALLENGE</span>
            <h2 className="max-w-[300px] text-[clamp(28px,2.6vw,36px)] font-extrabold leading-[1.1] tracking-[-0.02em]">
              Hiring shouldn&apos;t feel <span className="text-[#A896F8]">complicated.</span>
            </h2>
            <p className="max-w-[320px] text-sm leading-normal text-[#A6A3AE]">
              Growing businesses often need to recruit quickly while managing limited time, resources and
              hiring teams.
            </p>
          </div>
          {CHALLENGES.map((c, i) => (
            <div key={c} className="flex items-start gap-3.5 md:pl-6">
              <span className="text-[13px] font-bold text-[#A896F8]">0{i + 1}</span>
              <span className="max-w-[220px] text-base leading-[1.45]">{c}</span>
            </div>
          ))}
        </section>

        {/* Capabilities */}
        <section id="startup" className="grid scroll-mt-28 gap-10 pb-[clamp(56px,6vw,88px)] pt-[clamp(40px,6vw,72px)] lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col items-start gap-6">
              <span className="rounded-full bg-[#232323] px-3 py-[7px] text-[11px] font-bold tracking-[0.08em] text-white">
                FOR GROWING BUSINESSES
              </span>
              <h2 className="max-w-[600px] text-[clamp(30px,3.2vw,42px)] font-semibold leading-[1.12] tracking-[-0.03em] [text-wrap:pretty]">
                <span className="text-[#8B5CF6]">A practical hiring setup</span> for your next stage.
              </h2>
            </div>
            <p className="max-w-[460px] text-base leading-[1.55] text-[#6B6874]">
              Keep essential recruitment work straightforward without losing visibility as the number of
              roles and applicants grows.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 pb-10 sm:grid-cols-[repeat(2,minmax(0,286px))] sm:gap-y-14">
            {CARDS.map((c) => (
              <div
                key={c.title}
                className={`flex flex-col rounded-[22px] p-[17px] sm:h-[320px] ${c.bg} ${c.offset ? "sm:translate-y-10" : ""}`}
              >
                <span className="text-base font-semibold leading-tight">{c.title}</span>
                <span className="mt-2.5 text-[13px] leading-[1.35] text-[#232323]/85">{c.desc}</span>
                <div className="mt-5">{c.mock}</div>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="flex flex-col gap-14 rounded-[28px] bg-[#232323] px-[clamp(24px,3.8vw,56px)] pb-[clamp(24px,3.8vw,56px)] pt-[clamp(32px,5.5vw,80px)] text-white">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div className="flex flex-col items-start gap-5">
              <span className="rounded-full bg-[#A896F8] px-2.5 py-1.5 text-[9px] font-bold tracking-[0.06em] text-[#232323]">
                HOW IT WORKS FOR STARTUP &amp; GROWING BUSINESSES
              </span>
              <h2 className="max-w-[7.4em] text-[clamp(36px,5vw,72px)] font-bold leading-[0.98] tracking-[-0.035em]">
                Create a hiring process that can <span className="text-[#A896F8]">grow with your business</span>.
              </h2>
            </div>
            <p className="max-w-[310px] text-[13px] leading-[1.6] text-[#D4D3DA] lg:mt-24">
              Start with clear job openings, organize incoming applications and build a repeatable process
              as your team expands.
            </p>
          </div>

          <div
            className={`${manrope.className} grid justify-center gap-x-5 gap-y-8 sm:grid-cols-[repeat(2,minmax(0,272px))] lg:grid-cols-[repeat(4,minmax(0,272px))] lg:items-start`}
          >
            {STEPS.map((s, i) => (
              <div key={s.title} className={`flex flex-col gap-3 ${s.mt}`}>
                <span className="text-xs font-bold tracking-[0.08em] text-[#A6A3AE]">STEP 0{i + 1}</span>
                <div className={`flex aspect-[4/5] flex-col gap-4 rounded-[22px] p-[22px] text-[#232323] ${s.bg}`}>
                  <span className="max-w-[200px] text-2xl font-bold leading-[1.1] tracking-[-0.02em]">
                    {s.title}
                  </span>
                  <div className={`flex flex-1 items-center rounded-2xl p-3.5 ${s.inner}`}>
                    <div className="w-full">
                      <StepMock n={i} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* What you get */}
        <section
          className={`${manrope.className} grid items-start gap-10 rounded-[28px] bg-[#232323] px-12 pb-14 pt-14 text-white max-sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto]`}
        >
          <div className="flex flex-col items-start">
            <span className="rounded-full bg-white px-3 py-[7px] text-[11px] font-bold tracking-[0.06em] text-[#232323]">
              WHAT YOU GET
            </span>
            <h2 className="mt-5 max-w-[520px] text-[clamp(32px,3.3vw,44px)] font-medium leading-[1.06] tracking-[-0.035em]">
              Tools to support your <span className="text-[#A896F8]">hiring needs.</span>
            </h2>
            <p className="mt-6 text-[15px] leading-normal text-[#B5B2BD]">
              Explore the CUS Recruit capabilities that support this solution.
            </p>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-[repeat(2,minmax(0,267px))]">
            {TOOLS.map((t, i) => (
              <div key={t.title} className={`flex min-h-[220px] flex-col rounded-[16px] px-[23px] pb-[22px] pt-6 ${t.card}`}>
                <span className={`text-[13px] font-bold ${t.num}`}>0{i + 1}</span>
                <span className="mt-3 text-[18px] font-semibold tracking-[-0.01em]">{t.title}</span>
                <p className={`mt-2.5 text-sm leading-normal ${t.body}`}>{t.desc}</p>
                <Link href={t.href} className={`mt-auto pt-6 text-[13px] font-bold ${t.link}`}>
                  Explore →
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="flex flex-wrap items-center justify-between gap-8 rounded-[28px] bg-[#8B5CF6] px-[clamp(28px,4vw,56px)] py-[clamp(36px,5vw,72px)] text-white">
          <div className="flex max-w-[680px] flex-col gap-3">
            <span className="text-[10px] font-bold tracking-[0.1em]">CUS RECRUIT DASHBOARD</span>
            <h2 className="text-[clamp(30px,3.6vw,50px)] font-extrabold leading-[1.08] tracking-[-0.03em]">
              See your hiring activity in one place.
            </h2>
            <p className="text-sm leading-[1.55] text-[#F1EBFF]">
              Explore the CUS Recruit dashboard to see how jobs, candidates and team activity come together.
            </p>
          </div>
          <Link
            href="/book-a-demo"
            className="rounded-xl bg-[#232323] px-7 py-4 text-[15px] font-bold text-white transition hover:bg-black"
          >
            Explore CUS Recruit →
          </Link>
        </section>

        <div className="flex flex-wrap justify-between gap-3">
          <Link
            href="/solutions/hr-teams"
            className="rounded-xl border border-[#E8E6EE] bg-white px-[22px] py-3.5 text-sm font-bold transition hover:border-[#8B5CF6]"
          >
            ← Previous
          </Link>
          <Link
            href="/solutions/enterprise-hiring"
            className="rounded-xl border border-[#E8E6EE] bg-white px-[22px] py-3.5 text-sm font-bold transition hover:border-[#8B5CF6]"
          >
            Next Solution →
          </Link>
        </div>
      </main>
      </div>
      <div className="pt-12">
        <LandingFooter />
      </div>
    </div>
  );
}
