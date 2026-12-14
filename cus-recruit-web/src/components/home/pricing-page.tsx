import Image from "next/image";
import Link from "next/link";

import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { jakarta, jetbrains, MONO } from "@/components/home/landing/product-ui";
import { PricingQuoteForm } from "@/components/home/pricing-quote-form";

const BENEFITS = [
  "Transparent pricing with no hidden fees",
  "No setup costs",
  "Cancel anytime",
  "Fast onboarding — hiring in the same week",
];

const HERO_STEPS = [
  { n: "01", label: "DASHBOARD", text: "Keep your recruitment activities organized in one workspace." },
  { n: "02", label: "PIPELINES", text: "Track candidates through consistent hiring stages." },
  { n: "03", label: "ANALYTICS", text: "Review pipeline activity and recruitment metrics." },
];

const PLANS = [
  {
    n: "01",
    name: "Starter",
    text: "For small teams hiring for a few roles at a time.",
    items: ["Up to 5 open roles", "3 recruiter seats", "Hiring dashboard"],
    cta: "Start with Starter",
    href: "/book-a-demo",
    card: "bg-white border border-[#e7e6ec] md:mt-[60px] md:-rotate-2",
    ctaClass: "border-[1.5px] border-[#1c1b22] text-[#1c1b22] hover:bg-[#1c1b22] hover:text-white",
  },
  {
    n: "02",
    name: "Growth",
    text: "For growing companies running structured pipelines.",
    items: ["Up to 25 open roles", "15 recruiter seats", "Structured hiring stages", "Recruitment analytics"],
    cta: "Start with Growth →",
    href: "/book-a-demo",
    badge: "POPULAR",
    card: "bg-[#8b5cf6] text-white",
    ctaClass: "bg-white text-[#1c1b22] hover:bg-[#f0eafe]",
  },
  {
    n: "03",
    name: "Enterprise",
    text: "For large organizations hiring across teams and locations.",
    items: ["Unlimited roles", "Unlimited seats", "Dedicated support"],
    cta: "Talk to Sales",
    href: "#quote",
    card: "bg-[#96f5a8] md:mt-10 md:rotate-2",
    ctaClass: "bg-[#1c1b22] text-white hover:bg-[#2b2a31]",
  },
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
    <span className="flex h-5 w-5 flex-none items-center justify-center rounded-md bg-[#f0eafe] text-[11px] font-bold text-[#8b5cf6]">
      ✓
    </span>
  );
}

function IncludedCard({
  n,
  tag,
  title,
  text,
  className,
  tagClass,
  children,
}: {
  n: string;
  tag: string;
  title: string;
  text: string;
  className: string;
  tagClass: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-6 overflow-hidden rounded-3xl p-7 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <span className={`${MONO} text-[10px] tracking-[0.1em] opacity-75`}>{n}</span>
        <span className={`whitespace-nowrap rounded-full px-2.5 py-[5px] text-[10px] font-bold ${tagClass}`}>
          {tag}
        </span>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center">{children}</div>
      <div className="flex flex-col gap-2">
        <span className="text-[26px] font-bold leading-[1.1] tracking-[-0.035em]">{title}</span>
        <span className="text-[13px] leading-[1.55] opacity-85">{text}</span>
      </div>
    </div>
  );
}

export function PricingPage() {
  return (
    <div
      className={`${jakarta.variable} ${jetbrains.variable} min-h-screen bg-[#fbfaf8] font-[family-name:var(--font-jakarta)] text-[#1c1b22] antialiased`}
    >
      <LandingNavbar />

      <main className="laptop-fit mx-auto flex max-w-[1540px] flex-col gap-[clamp(72px,9vw,112px)] px-6 pb-12 pt-28 sm:px-10 lg:px-14">
        {/* Hero banner */}
        <section className="relative flex min-h-[640px] flex-col justify-between gap-10 overflow-hidden rounded-[28px] bg-[#8b5cf6] p-6 sm:p-12">
          <Image
            src="/product/pricing-hero.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1540px) 1428px, 100vw"
            className="pointer-events-none object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-[#1c1b22]/45" />
          <div className="relative flex max-w-[560px] flex-col items-start gap-[18px]">
            <span
              className={`${MONO} flex items-center gap-2 rounded-full bg-white px-3 py-[7px] text-[10px] font-bold tracking-[0.1em]`}
            >
              <span className="h-[7px] w-[7px] rounded-full bg-[#8b5cf6]" />
              CUS RECRUIT PRICING
            </span>
            <h1 className="text-[clamp(3rem,7vw,5.25rem)] font-extrabold leading-[0.92] tracking-[-0.05em]">
              Hire with <span className="text-white">structure</span>
            </h1>
            <p className="max-w-[380px] text-base leading-[1.5]">
              One centralized workspace for roles, candidates and team activity.
            </p>
          </div>
          <div className="relative grid gap-2 rounded-[20px] bg-white/90 p-2 backdrop-blur-xl md:grid-cols-3">
            {HERO_STEPS.map((s, i) => (
              <div
                key={s.n}
                className={`flex items-start gap-3.5 rounded-[14px] px-5 py-[18px] ${
                  i === 0 ? "bg-[#8b5cf6] text-white" : "text-[#1c1b22]"
                }`}
              >
                <span
                  className={`text-[28px] font-extrabold leading-none tracking-[-0.04em] ${
                    i === 0 ? "text-white" : "text-[#8b5cf6]"
                  }`}
                >
                  {s.n}
                </span>
                <div className="flex flex-col gap-1.5">
                  <span className={`${MONO} text-[10px] font-bold tracking-[0.1em]`}>{s.label}</span>
                  <span className="text-[13px] leading-[1.5]">{s.text}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quote */}
        <section id="quote" className="grid scroll-mt-28 items-start gap-14 lg:grid-cols-2">
          <div className="flex flex-col gap-[22px] pt-6">
            <Pill>PRICING</Pill>
            <h2 className="text-[clamp(2.25rem,4.4vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.045em] [text-wrap:balance]">
              <span className="font-semibold text-[#8b5cf6]">CUS Recruit</span> plans that grow
              with your hiring team
            </h2>
            <p className="max-w-[440px] text-[15px] leading-[1.6] text-[#5e5c68] [text-wrap:pretty]">
              Start small, add roles and recruiters as you scale. Every plan includes the
              centralized hiring dashboard.
            </p>
            <div className="flex flex-col gap-3 pt-2">
              <span className={`${MONO} text-[9px] font-bold tracking-[0.1em] text-[#5e5c68]`}>
                EVERY PLAN GIVES YOU
              </span>
              {BENEFITS.map((b) => (
                <div key={b} className="flex items-center gap-2.5 text-sm">
                  <Tick />
                  {b}
                </div>
              ))}
            </div>
          </div>
          <PricingQuoteForm />
        </section>

        {/* Included */}
        <section className="flex flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-col gap-4">
              <Pill>WHAT YOU GET</Pill>
              <h2 className="text-[clamp(2.75rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
                Everything is <span className="font-semibold text-[#8b5cf6]">included.</span>
              </h2>
            </div>
            <p className="max-w-[320px] text-sm leading-[1.6] text-[#5e5c68]">
              Every plan comes with the core hiring tools. Bigger plans add analytics and
              dedicated support.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-6">
            <IncludedCard
              n="01"
              tag="All plans"
              title="Hiring Dashboard"
              text="Keep your recruitment activities organized in one workspace."
              className="min-h-[440px] bg-[#8b5cf6] text-white md:col-span-4"
              tagClass="bg-white text-[#8b5cf6]"
            >
              <div className="flex w-full max-w-[420px] -rotate-2 flex-col gap-3 rounded-2xl bg-white p-4 text-[#1c1b22] shadow-[0_20px_40px_rgba(28,27,34,.25)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Open roles</span>
                  <span className={`${MONO} text-[9px] font-bold text-[#8b5cf6]`}>LIVE</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    ["12", "Roles", true],
                    ["148", "Candidates", false],
                    ["9", "Offers", false],
                  ].map(([v, l, on]) => (
                    <div
                      key={l as string}
                      className={`rounded-[10px] p-2.5 ${on ? "bg-[#8b5cf6] text-white" : "bg-[#f0eafe]"}`}
                    >
                      <div className="text-xl font-extrabold tracking-[-0.04em]">{v}</div>
                      <div className="text-[10px] opacity-80">{l}</div>
                    </div>
                  ))}
                </div>
                {[
                  ["Product Designer", "#8b5cf6", "75%", "w-[90px]"],
                  ["Frontend Engineer", "#96f5a8", "45%", "w-[60px]"],
                ].map(([name, dot, pct, w]) => (
                  <div key={name} className="flex items-center gap-2.5 text-[11px]">
                    <span className="h-2 w-2 rounded-full" style={{ background: dot }} />
                    <span className="flex-1 font-semibold">{name}</span>
                    <span className={`flex h-1.5 overflow-hidden rounded-full bg-[#f0eafe] ${w}`}>
                      <span className="bg-[#8b5cf6]" style={{ width: pct }} />
                    </span>
                  </div>
                ))}
              </div>
            </IncludedCard>

            <IncludedCard
              n="02"
              tag="All plans"
              title="Candidate pipelines"
              text="Track candidates through consistent hiring stages."
              className="min-h-[440px] border border-[#e7e6ec] bg-white md:col-span-2"
              tagClass="bg-[#f0eafe] text-[#8b5cf6]"
            >
              <div className="grid w-full grid-cols-4 gap-2">
                {[
                  ["Applied", 42, 4],
                  ["Screen", 18, 3],
                  ["Interview", 7, 2],
                  ["Offer", 3, 1],
                ].map(([label, count, rows]) => (
                  <div key={label as string} className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] font-bold text-[#5e5c68]">
                      <span>{label}</span>
                      <span className="text-[#8b5cf6]">{count}</span>
                    </div>
                    {Array.from({ length: rows as number }).map((_, r) => (
                      <div
                        key={r}
                        className={`h-[26px] rounded-lg ${label === "Offer" ? "bg-[#8b5cf6]" : "bg-[#f0eafe]"}`}
                        style={{ opacity: label === "Offer" ? 1 : 1 - r * 0.18 }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </IncludedCard>

            <IncludedCard
              n="03"
              tag="All plans"
              title="Team collaboration"
              text="Keep hiring activity visible to the people involved."
              className="min-h-[340px] border border-[#e7e6ec] bg-white md:col-span-2"
              tagClass="bg-[#f0eafe] text-[#8b5cf6]"
            >
              <div className="flex w-full flex-col items-start gap-3">
                <div className="flex">
                  {["#a78bf7", "#f49a9a", "#9bdeec", "#96f5a8"].map((c, i) => (
                    <span
                      key={c}
                      className="h-10 w-10 rounded-full border-[3px] border-white"
                      style={{ background: c, marginLeft: i ? -12 : 0 }}
                    />
                  ))}
                  <span className="-ml-3 flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-[#1c1b22] text-[11px] font-bold text-white">
                    +6
                  </span>
                </div>
                <div className="rounded-[14px] rounded-bl bg-[#f0eafe] px-3.5 py-2.5 text-xs">
                  Moved Sara to interview ✓
                </div>
              </div>
            </IncludedCard>

            <IncludedCard
              n="04"
              tag="Growth +"
              title="Recruitment Analytics"
              text="Get better visibility into your hiring activities."
              className="min-h-[340px] bg-[#96f5a8] md:col-span-2"
              tagClass="bg-[#1c1b22] text-white"
            >
              <div className="flex w-full flex-col gap-2.5">
                <div className="flex items-baseline gap-2">
                  <span className="text-[44px] font-extrabold leading-none tracking-[-0.05em]">+32%</span>
                  <span className="text-[11px] font-semibold">hires this quarter</span>
                </div>
                <div className="flex h-20 items-end gap-1.5">
                  {[30, 45, 38, 60, 52, 75, 90].map((h, i) => (
                    <span
                      key={i}
                      className="flex-1 rounded-t-md rounded-b-sm"
                      style={{ height: `${h}%`, background: i === 6 ? "#1c1b22" : "rgba(28,27,34,.18)" }}
                    />
                  ))}
                </div>
              </div>
            </IncludedCard>

            <IncludedCard
              n="05"
              tag="Enterprise"
              title="Dedicated support"
              text="A dedicated team for large organizations."
              className="min-h-[340px] bg-[#212024] text-white md:col-span-2"
              tagClass="bg-[#8b5cf6] text-white"
            >
              <div className="flex w-full flex-col gap-2">
                <div className="self-start rounded-[14px] rounded-bl bg-[#2e2d33] px-3.5 py-2.5 text-xs text-[#e7e6ec]">
                  Need help setting up roles?
                </div>
                <div className="self-end rounded-[14px] rounded-br bg-[#8b5cf6] px-3.5 py-2.5 text-xs">
                  Your manager is on it.
                </div>
                <div className="flex items-center gap-2 text-[10px] text-[#c9c7d1]">
                  <span className="h-2 w-2 rounded-full bg-[#96f5a8]" />
                  Online · replies in minutes
                </div>
              </div>
            </IncludedCard>
          </div>
        </section>

        {/* Plans */}
        <section id="plans" className="flex scroll-mt-28 flex-col items-center gap-8">
          <div className="flex flex-col items-center gap-4 text-center">
            <h2 className="max-w-[480px] text-[clamp(1.9rem,3vw,2.1rem)] font-bold leading-[1.1] tracking-[-0.045em]">
              Choose the plan that fits <span className="text-[#8b5cf6]">your team.</span>
            </h2>
            <p className="max-w-[380px] text-[13px] leading-[1.55] text-[#5e5c68]">
              Every plan includes the hiring dashboard, candidate pipelines and team
              collaboration.
            </p>
          </div>
          <div className="grid w-full max-w-[960px] items-start gap-6 md:grid-cols-3">
            {PLANS.map((p) => (
              <div key={p.name} className={`flex flex-col gap-5 rounded-[22px] p-8 ${p.card}`}>
                <div className="flex items-center justify-between">
                  <span
                    className={`${MONO} text-[9px] font-bold tracking-[0.1em] ${p.n === "01" ? "text-[#8b5cf6]" : ""}`}
                  >
                    PLAN {p.n}
                  </span>
                  {p.badge && (
                    <span className="rounded-full bg-[#96f5a8] px-2 py-1 text-[9px] font-bold text-[#1c1b22]">
                      {p.badge}
                    </span>
                  )}
                </div>
                <div className="text-4xl font-extrabold tracking-[-0.05em]">{p.name}</div>
                <p className={`text-[13px] leading-[1.55] ${p.n === "01" ? "text-[#5e5c68]" : ""}`}>
                  {p.text}
                </p>
                <div className="flex flex-col gap-2.5 text-[13px]">
                  {p.items.map((it) => (
                    <span key={it}>✓ {it}</span>
                  ))}
                </div>
                <Link
                  href={p.href}
                  className={`rounded-full px-3 py-[11px] text-center text-xs font-bold transition ${p.ctaClass}`}
                >
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Custom plan CTA */}
        <section className="flex flex-wrap items-center justify-between gap-8 rounded-[22px] bg-[#8b5cf6] p-[clamp(2rem,5vw,3.5rem)] text-white">
          <div className="flex max-w-[620px] flex-col gap-4">
            <span className={`${MONO} text-[10px] font-bold tracking-[0.12em]`}>CUSTOM PLANS</span>
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.02] tracking-[-0.045em]">
              Need a custom plan for your team?
            </h2>
            <p className="text-sm leading-[1.55]">
              Tell us about your hiring volume and we’ll put together a plan that fits.
            </p>
          </div>
          <Link
            href="#quote"
            className="whitespace-nowrap rounded-full bg-[#1c1b22] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#2b2a31]"
          >
            Contact Sales →
          </Link>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
