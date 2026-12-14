import Link from "next/link";

import { DemoRequestForm } from "@/components/home/demo-request-form";
import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { jakarta, jetbrains, MONO } from "@/components/home/landing/product-ui";

const BENEFITS = [
  "A walkthrough tailored to how your team hires",
  "AI matching, pipelines and analytics in action",
  "Answers on setup, pricing and onboarding",
  "No commitment — 30 minutes, at a time that suits you",
];

const STEPS = [
  {
    n: "01",
    title: "Tell us about your team",
    text: "Share a few details so we can tailor the session to your hiring volume.",
  },
  {
    n: "02",
    title: "We schedule a call",
    text: "A product specialist reaches out within one business day to book a time.",
  },
  {
    n: "03",
    title: "See CUS Recruit live",
    text: "Walk through your workflow in the product and get your questions answered.",
  },
];

const STATS = [
  { value: "30 min", label: "Guided session" },
  { value: "1 day", label: "Response time" },
  { value: "Free", label: "No commitment" },
];

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span
      className={`${MONO} self-start rounded-full bg-[#1c1b22] px-2.5 py-[5px] text-[9px] font-bold tracking-[0.1em] text-white`}
    >
      {children}
    </span>
  );
}

function Tick() {
  return (
    <span className="flex h-6 w-6 flex-none items-center justify-center rounded-md bg-[#f0eafe] text-[11px] font-bold text-[#8b5cf6]">
      ✓
    </span>
  );
}

export function DemoPage() {
  return (
    <div
      className={`${jakarta.variable} ${jetbrains.variable} min-h-screen bg-[#fbfaf8] font-[family-name:var(--font-jakarta)] text-[#1c1b22] antialiased`}
    >
      <LandingNavbar />

      <main className="mx-auto flex w-full max-w-[1540px] flex-col gap-[clamp(64px,8vw,104px)] px-6 pb-12 pt-14 sm:px-10 sm:pt-20 lg:px-14">
        {/* Hero + form */}
        <section className="grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,640px)] lg:gap-20">
          <div className="flex flex-col gap-[22px] lg:pt-6">
            <span
              className={`${MONO} flex items-center gap-2 self-start rounded-full border border-[#e7e6ec] bg-white px-3 py-[7px] text-[10px] font-bold tracking-[0.1em]`}
            >
              <span className="h-[7px] w-[7px] rounded-full bg-[#8b5cf6]" />
              BOOK A DEMO
            </span>
            <h1 className="text-[clamp(3rem,6.5vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.05em]">
              Get to know <span className="text-[#8b5cf6]">CUS Recruit.</span>
            </h1>
            <p className="max-w-[540px] text-[17px] leading-[1.6] text-[#5e5c68] [text-wrap:pretty]">
              Ready to upgrade your hiring? Talk to our team and see how one centralized workspace
              keeps roles, candidates and decisions moving.
            </p>

            <div className="flex flex-col gap-3 pt-2">
              <span className={`${MONO} text-[10px] font-bold tracking-[0.1em] text-[#5e5c68]`}>
                YOUR DEMO INCLUDES
              </span>
              {BENEFITS.map((b) => (
                <div key={b} className="flex items-center gap-3 text-[16px]">
                  <Tick />
                  {b}
                </div>
              ))}
            </div>

            <div className="mt-4 grid max-w-[600px] grid-cols-3 gap-2 rounded-[20px] border border-[#e7e6ec] bg-white p-2">
              {STATS.map((s, i) => (
                <div
                  key={s.label}
                  className={`flex flex-col gap-1 rounded-[14px] px-5 py-5 ${
                    i === 0 ? "bg-[#8b5cf6] text-white" : ""
                  }`}
                >
                  <span className="text-[28px] font-extrabold leading-none tracking-[-0.04em]">
                    {s.value}
                  </span>
                  <span
                    className={`${MONO} text-[9px] font-bold tracking-[0.1em] ${
                      i === 0 ? "text-white/80" : "text-[#5e5c68]"
                    }`}
                  >
                    {s.label.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <DemoRequestForm />
        </section>

        {/* What happens next */}
        <section className="flex flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-col gap-4">
              <Pill>WHAT HAPPENS NEXT</Pill>
              <h2 className="text-[clamp(2.25rem,4.4vw,3.5rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
                Three simple <span className="font-semibold text-[#8b5cf6]">steps.</span>
              </h2>
            </div>
            <p className="max-w-[360px] text-[15px] leading-[1.6] text-[#5e5c68]">
              From request to live walkthrough — usually within the same week.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div
                key={s.n}
                className={`flex min-h-[260px] flex-col justify-between gap-8 rounded-3xl p-7 ${
                  i === 0
                    ? "bg-[#8b5cf6] text-white"
                    : i === 1
                      ? "border border-[#e7e6ec] bg-white"
                      : "bg-[#96f5a8]"
                }`}
              >
                <span className="text-[56px] font-extrabold leading-none tracking-[-0.05em]">
                  {s.n}
                </span>
                <div className="flex flex-col gap-2">
                  <span className="text-[26px] font-bold leading-[1.1] tracking-[-0.035em]">
                    {s.title}
                  </span>
                  <span className={`text-[15px] leading-[1.55] ${i === 1 ? "text-[#5e5c68]" : "opacity-85"}`}>
                    {s.text}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="flex flex-wrap items-center justify-between gap-8 rounded-[22px] bg-[#1c1b22] p-[clamp(2rem,5vw,3.5rem)] text-white">
          <div className="flex max-w-[620px] flex-col gap-4">
            <span className={`${MONO} text-[10px] font-bold tracking-[0.12em] text-[#c9bbf9]`}>
              PRICING
            </span>
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.02] tracking-[-0.045em]">
              Want to compare plans first?
            </h2>
            <p className="text-sm leading-[1.55] text-[#c9c7d1]">
              Transparent pricing, no setup costs, cancel anytime.
            </p>
          </div>
          <Link
            href="/pricing"
            className="whitespace-nowrap rounded-full bg-[#8b5cf6] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#7a48ee]"
          >
            View pricing →
          </Link>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
