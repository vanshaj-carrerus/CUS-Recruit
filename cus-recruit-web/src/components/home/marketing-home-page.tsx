import Image from "next/image";
import Link from "next/link";
import { DM_Sans, Syne } from "next/font/google";
import type { ReactNode } from "react";

import { MarketingNavbar } from "@/components/home/marketing-navbar";

const display = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const sans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const tt = (file: string) => `https://www.teamtailor.com/images/media/${file}`;

const btnPrimary =
  "inline-flex items-center justify-center rounded-xl bg-primary px-7 py-3.5 text-[15px] font-semibold text-primary-foreground transition hover:brightness-95";

function PrimaryCta({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={btnPrimary}>
      {children}
    </Link>
  );
}

function BrandMark({ size = 44 }: { size?: number }) {
  return (
    <Link href="/" className="flex items-center">
      <Image
        src="/brand/cus-tech-logo.png"
        alt="CUS Tech"
        width={size}
        height={size}
        className="object-contain"
        style={{ width: size, height: size }}
      />
    </Link>
  );
}

const PARTNER_LOGOS = [
  { src: "/images/partners/custech.png", alt: "CUSTECH" },
  { src: "/images/partners/careerus-solutions.png", alt: "CareerUS solutions" },
  { src: "/images/partners/cus-interview.png", alt: "CUS Interview" },
];

const PARTNER_LOGO_LOOP = [
  ...PARTNER_LOGOS,
  ...PARTNER_LOGOS,
  ...PARTNER_LOGOS,
  ...PARTNER_LOGOS,
];

const PILLARS = [
  {
    title: "Attract",
    copy: "Stand out with a strong employer brand and a candidate journey that feels simple.",
    img: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Engage",
    copy: "Keep candidates warm with clear communication, triggers, and automation.",
    img: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Hire",
    copy: "Collaborate with your team and move the right people through your pipeline.",
    img: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Onboard",
    copy: "Welcome new hires with a structured handoff from candidate to teammate.",
    img: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
  },
];

const SHOWCASE = [
  {
    title: "An all-in-one platform",
    copy: "Everything you need to attract, manage and hire talent — in one place.",
    img: "69e0b48bf21b82cad83ca504_6943d1c75727a1e-666f7a7f83315a77.png",
    reverse: false,
  },
  {
    title: "Analytics that tell a story",
    copy: "Set goals, track progress, and understand how your hiring funnel performs.",
    img: "69e0b496f21b82cad83ca738_69831651b04de5f-8b6686f82eec6b2a.jpeg",
    reverse: true,
  },
];

const EXPERIENCE = [
  {
    title: "Career site builder",
    copy: "Build your careers site in minutes. Our editor makes it easy to create and update your website.",
    img: "69e0b495f21b82cad83ca72c_6943d184414691a-78fac2dcba957237.png",
  },
  {
    title: "Talent pool alerts",
    copy: "Let candidates show interest by connecting with your company. Grow a stronger talent pool.",
    img: "69e0b489f21b82cad83ca4cd_6943d17c4e2ec92-4ac556156a8e5bd2.png",
  },
  {
    title: "Email campaigns",
    copy: "Keep your candidates engaged with timely touch points and targeted email campaigns.",
    img: "69e0b48bf21b82cad83ca52e_6983165d315d233-ffae93c36dc0c8d9.jpeg",
  },
  {
    title: "Onboarding flows",
    copy: "Give new hires the best start with a smooth and engaging experience from day one.",
    img: "69e0b490f21b82cad83ca5d2_6983168273a9cdf-6a9c1a87bc5ea934.jpeg",
  },
];

const INTEGRATIONS = [
  {
    title: "E-signing",
    bg: "#4f8cff",
    icons: [
      "693612f15420c1d9463caca7_original-fab83f4c00497119.png",
      "693612eefdf448610bd89f1e_original-8ea05359940f062b.png",
      "693612ec277af0e988c42544_original-001f3dc9f0da76bd.png",
      "693612e7031cd19882085502_original-629828018b3a1f09.png",
    ],
  },
  {
    title: "HR Systems",
    bg: "#2ec4a0",
    icons: [
      "693612d6df6ffa594a9ed16e_original-a5c8b9676c21fc94.png",
      "693612d7890ad00fd1fb3a51_original-a3dfebc26ef49519.png",
      "693612d7cf5fc46433f12f7c_original-243a33bbf87be8ff.png",
      "693612d82b192c4ce8b3b12f_original-ff8f75f5952b12c9.png",
    ],
  },
  {
    title: "Assessment",
    bg: "#2a2a2a",
    icons: [
      "693612da6ea678855f9300d3_original-08f66263fd2ce43f.png",
      "693612dae764192fcb74bfd5_original-17101ae3f2369fd5.png",
      "693612dc0f086e839c74b4af_original-ea8265d5019931de.png",
      "693612dca597b535c54f18ee_original-d3c291ac96a6aa18.png",
    ],
  },
  {
    title: "Job Boards",
    bg: "#f0d84a",
    icons: [
      "693612d8348669d6e192836d_original-3d15bfa0bf5b801e.png",
      "693612d97f212b947f7a9e43_original-bb648457d054beb2.png",
      "693612da6ea678855f9300d3_original-08f66263fd2ce43f.png",
      "693612e01dfa3090ec70a8c4_original-426483beb922547d.png",
    ],
  },
];

const FEATURES: { title: string; copy: string; icon: string }[] = [
  { title: "E-signature", copy: "Candidates can sign job offers and onboarding documents with ease.", icon: "69e0b48cf21b82cad83ca53f_69425df61df4373-5ff9f0e8d8185602.svg" },
  { title: "External recruiters", copy: "Invite external recruiters and get help finding the right talent.", icon: "69e0b48df21b82cad83ca54e_69425deee6149e1-ad4abf3656453756.svg" },
  { title: "Group meetings", copy: "Easily invite multiple candidates to group interview sessions.", icon: "69e0b48ef21b82cad83ca56f_69425de52021664-0198f7028f6cc6a3.svg" },
  { title: "Interview kits", copy: "Align on what information is needed and how to conduct the interview.", icon: "69e0b48ff21b82cad83ca591_69425dde5f1427d-cbbaa7e257cf7900.svg" },
  { title: "Requisitions", copy: "Manage and publish jobs with structure.", icon: "69e0b492f21b82cad83ca654_69425dcf5f1427d-f9d41682e913de94.svg" },
  { title: "Scorecards", copy: "Evaluate candidates based on a set of criteria for skills and traits.", icon: "69e0b494f21b82cad83ca6fc_69425dc97675755-5a1c14e52cf504cd.svg" },
  { title: "Audit log", copy: "Keep track of all activity in the platform.", icon: "69e0b489f21b82cad83ca4d6_69425dc2fa0ec9b-b603797aa9730ac1.svg" },
  { title: "Interview recording", copy: "Focus on your candidate and record the meeting.", icon: "69e0b491f21b82cad83ca641_69425dacbe0a8a2-93ea7de44934a776.svg" },
  { title: "Multi-language", copy: "Attract with sites and processes in candidates' languages.", icon: "69e0b48ff21b82cad83ca5a4_69425db8dd426c1-94b6776fa2ba71ca.svg" },
  { title: "Email & SMS", copy: "Send emails and text messages and reach your candidates faster.", icon: "69e0b493f21b82cad83ca6ce_69425da2f5c4a6b-8a9485646eafa783.svg" },
  { title: "2FA & SSO", copy: "Increase the login security of your organization.", icon: "69e0b488f21b82cad83ca4ad_69425d8b0eb0824-f1f9ba361eddd4c9.svg" },
  { title: "Team Stories", copy: "Let your team share photos and videos from their workdays.", icon: "69e0b498f21b82cad83ca7a8_69425d80d6b3d7f-5daf1299f2167123.svg" },
];

const REVIEWS = [
  {
    quote: "CUS Tech was an awesome match for us and as we have continued to grow, the continued development of its features have really strengthened our relationship!",
    name: "Alexandra Berg",
    role: "Talent Acquisition Lead",
    img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
  },
  {
    quote: "Co-pilot has been a great addition to our team. It's helped us streamline our process and save time on repetitive tasks.",
    name: "Marcus Lind",
    role: "People Partner",
    img: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80",
  },
  {
    quote: "The candidate experience is super important to us and CUS Tech has allowed us to make sure each touchpoint is personalised.",
    name: "Sofia Nyman",
    role: "HR Director",
    img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80",
  },
];

const FOOTER = {
  Product: ["Applicant tracking system", "Employer branding", "ATS for Enterprise", "Features", "Integrations", "Pricing"],
  Resources: ["Product news", "Content hub", "Help center", "Partnerships", "API documentation"],
  Company: ["Careers", "Customers", "Contact"],
  Legal: ["Privacy Policy", "Cookie Policy", "Security & Data Protection"],
};

export function MarketingHomePage() {
  return (
    <div className={`theme-cus-tech ${sans.className} min-h-screen bg-background text-foreground antialiased`}>
      <MarketingNavbar />

      {/* HERO — one composition: brand, headline, line, CTA, full-bleed product */}
      <section className="cus-atmosphere relative overflow-hidden">
        <div className="cus-grid-fade pointer-events-none absolute inset-0 opacity-70" aria-hidden />

        <div className="relative mx-auto flex min-h-[calc(100svh-68px)] max-w-[1240px] flex-col px-5 pt-10 md:px-8 md:pt-14">
          <div className="mx-auto mt-10 w-full max-w-3xl text-center">
            <p
              className={`cus-hero-rise ${display.className} text-[clamp(2.75rem,8vw,5.5rem)] font-extrabold leading-[0.92] tracking-[-0.04em] text-foreground`}
            >
              CUS Tech
            </p>
            <span
              aria-hidden
              className="cus-brand-mark-line mx-auto mt-3 block h-1.5 w-24 rounded-sm bg-primary md:w-32"
            />

            <h1
              className={`cus-hero-rise-2 ${display.className} mt-8 text-[clamp(1.75rem,4.2vw,2.85rem)] font-bold leading-[1.12] tracking-[-0.03em] text-foreground`}
            >
              Hire smart. Grow fast.
            </h1>
            <p className="cus-hero-rise-2 mx-auto mt-4 max-w-md text-[16px] leading-relaxed text-foreground/55 md:text-[17px]">
              The intelligent ATS built for modern hiring teams.
            </p>
            <div className="cus-hero-rise-3 mt-8 flex justify-center gap-3">
              <PrimaryCta href="/book-a-demo">Book a demo</PrimaryCta>
            </div>
          </div>

          <div className="cus-hero-image relative mt-auto w-full pt-10 md:pt-14">
            <Image
              src="/images/hero-ats-nobg.png"
              alt="CUS Tech hiring pipeline on tablet"
              width={1600}
              height={1000}
              className="animate-float-subtle mx-auto h-auto w-full max-w-[1360px] object-contain object-bottom"
              priority
              unoptimized
            />
          </div>
        </div>
      </section>

      {/* TRUST — outside first viewport */}
      <section className="border-y border-border bg-secondary/50 py-10 md:py-12">
        <div className="mx-auto max-w-[1240px] px-5 md:px-8">
          <p className="text-center text-[13px] font-medium tracking-wide text-foreground/40">
            Trusted by teams across the CUS family
          </p>
          <div className="logo-marquee relative mx-auto mt-6 max-w-[820px]">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-secondary to-transparent md:w-14" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-secondary to-transparent md:w-14" />
            <div className="logo-marquee-track">
              {[...PARTNER_LOGO_LOOP, ...PARTNER_LOGO_LOOP].map((logo, i) => (
                <div
                  key={`${logo.alt}-${i}`}
                  className="flex h-11 shrink-0 items-center justify-center px-5 md:h-12 md:px-6"
                >
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={180}
                    height={48}
                    className="h-8 w-auto max-w-[150px] object-contain opacity-60 grayscale contrast-125 md:h-9"
                    unoptimized
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="bg-background">
        <div className="mx-auto max-w-[720px] px-5 py-16 text-center md:px-8 md:py-20">
          <h2
            className={`${display.className} text-[1.85rem] font-bold leading-snug tracking-tight text-foreground md:text-[2.35rem]`}
          >
            One platform to attract, hire, and onboard talent.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-foreground/55">
            CUS Tech gives hiring teams everything they need — without the clutter.
          </p>
        </div>
      </section>

      {/* PILLARS — numbered strips, not card grid */}
      <section id="product" className="border-t border-border bg-secondary/30">
        <div className="mx-auto max-w-[1080px] px-5 py-16 md:px-8 md:py-24">
          <div className="space-y-0 divide-y divide-border">
            {PILLARS.map((p, i) => (
              <article
                key={p.title}
                className="grid items-center gap-6 py-10 md:grid-cols-[auto_1fr_minmax(0,280px)] md:gap-10 md:py-12"
              >
                <span
                  className={`${display.className} text-4xl font-extrabold tabular-nums text-primary md:text-5xl`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className={`${display.className} text-2xl font-bold tracking-tight`}>{p.title}</h3>
                  <p className="mt-2 max-w-md text-[15px] leading-relaxed text-foreground/55">{p.copy}</p>
                </div>
                <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-muted md:aspect-[4/3]">
                  <Image src={p.img} alt={p.title} fill className="object-cover" sizes="280px" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section className="bg-foreground py-16 text-background md:py-24">
        <div className="mx-auto max-w-3xl px-5 text-center md:px-8">
          <p
            className={`${display.className} text-[1.45rem] font-semibold leading-snug tracking-tight md:text-[2rem] md:leading-[1.3]`}
          >
            &ldquo;Excellent support, user friendly system and always in the forefront of new
            technical solutions.&rdquo;
          </p>
        </div>
      </section>

      {/* SHOWCASE ROWS */}
      {SHOWCASE.map((s, i) => (
        <section
          key={s.title}
          id={i === 0 ? "solutions" : undefined}
          className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20"
        >
          <div
            className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${s.reverse ? "lg:[&>*:first-child]:order-2" : ""}`}
          >
            <div>
              <h2 className={`${display.className} text-3xl font-bold tracking-tight md:text-[2.5rem]`}>
                {s.title}
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-foreground/65">{s.copy}</p>
            </div>
            <div className="overflow-hidden rounded-2xl bg-muted">
              <div className="relative h-64 md:h-80">
                <Image src={tt(s.img)} alt={s.title} fill className="object-cover object-top" sizes="560px" />
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* CANDIDATE EXPERIENCE */}
      <section className="border-t border-border bg-secondary/40 py-20 md:py-28">
        <div className="mx-auto max-w-[1240px] px-5 md:px-8">
          <h2 className={`${display.className} max-w-2xl text-3xl font-bold tracking-tight md:text-[2.5rem]`}>
            Candidate experience. Make a great first impression.
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {EXPERIENCE.map((c) => (
              <article key={c.title}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                  <Image src={tt(c.img)} alt={c.title} fill className="object-cover" sizes="300px" />
                </div>
                <h3 className={`${display.className} mt-4 text-lg font-bold`}>{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/55">{c.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* LOVED BY */}
      <section id="customers" className="border-y border-border py-16 md:py-20">
        <div className="mx-auto max-w-[1240px] px-5 text-center md:px-8">
          <h2 className={`${display.className} text-3xl font-bold tracking-tight md:text-4xl`}>
            Loved by candidates, recruiters and hiring managers alike.
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-10 md:gap-14">
            {["G2", "Capterra", "GetApp", "Trustpilot"].map((name) => (
              <div key={name} className="text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-xl border border-border bg-surface text-sm font-bold">
                  {name[0]}
                </div>
                <p className="mt-2 text-sm font-semibold">{name}</p>
                <p className="text-xs text-foreground/40">5.0 average</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCT BAND */}
      <section className="cus-atmosphere relative overflow-hidden py-16 md:py-24">
        <div className="relative mx-auto max-w-[1080px] px-5 text-center md:px-8">
          <h2 className={`${display.className} text-2xl font-bold tracking-tight md:text-[2.25rem]`}>
            Begin every day with clarity.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[15px] text-foreground/55">
            Your hiring pipeline, meetings, and next steps — in one calm view.
          </p>
          <div className="mx-auto mt-10 max-w-3xl">
            <Image
              src="/images/hero-ats-nobg.png"
              alt="CUS Tech dashboard"
              width={1400}
              height={900}
              className="h-auto w-full"
              unoptimized
            />
          </div>
        </div>
      </section>

      {/* INTEGRATIONS */}
      <section className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <div className="text-center">
          <h2 className={`${display.className} text-3xl font-bold tracking-tight md:text-[2.5rem]`}>
            450+ powerful integrations.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[17px] text-foreground/60">
            Streamline your recruitment process by integrating with the best tools on the market.
          </p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INTEGRATIONS.map((block) => (
            <div
              key={block.title}
              className="min-h-[260px] overflow-hidden rounded-2xl p-5"
              style={{ background: block.bg }}
            >
              <p
                className={`text-base font-semibold ${block.bg === "#f0d84a" ? "text-foreground" : "text-white"}`}
              >
                {block.title}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {block.icons.map((icon) => (
                  <div
                    key={icon}
                    className="flex aspect-square items-center justify-center rounded-xl bg-white/95 p-2"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={tt(icon)} alt="" className="max-h-full max-w-full object-contain" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EVEN MORE */}
      <section id="pricing" className="border-t border-border bg-secondary/30 py-20 md:py-28">
        <div className="mx-auto max-w-[1240px] px-5 md:px-8">
          <h2 className={`${display.className} text-3xl font-bold tracking-tight md:text-[2.5rem]`}>
            Even more inside.
          </h2>
          <div className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} className="flex gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary/35">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tt(f.icon)} alt="" className="h-7 w-7 object-contain" />
                </div>
                <div>
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/55">{f.copy}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section id="resources" className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
        <h2 className={`${display.className} text-center text-3xl font-bold tracking-tight md:text-4xl`}>
          What our users are saying
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <blockquote key={r.name} className="relative overflow-hidden rounded-2xl bg-foreground text-white">
              <div className="absolute inset-0">
                <Image src={r.img} alt="" fill className="object-cover opacity-40" sizes="380px" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/20" />
              </div>
              <div className="relative flex min-h-[320px] flex-col justify-end p-6">
                <p className="text-sm leading-relaxed text-white/95">&ldquo;{r.quote}&rdquo;</p>
                <footer className="mt-4">
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-sm text-white/65">{r.role}</p>
                </footer>
              </div>
            </blockquote>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="cus-atmosphere border-t border-border py-20 text-center md:py-24">
        <h2 className={`${display.className} text-2xl font-bold tracking-tight md:text-[2.5rem]`}>
          Ready to hire smarter?
        </h2>
        <p className="mt-3 text-[16px] text-foreground/55">Book a demo and see CUS Tech in action.</p>
        <div className="mt-8">
          <PrimaryCta href="/book-a-demo">Book a demo</PrimaryCta>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border bg-background pt-16 pb-10">
        <div className="mx-auto max-w-[1240px] px-5 md:px-8">
          <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-5">
            {Object.entries(FOOTER).map(([group, links]) => (
              <div key={group}>
                <p className="text-xs font-semibold uppercase tracking-wide text-foreground/45">{group}</p>
                <ul className="mt-4 space-y-2.5">
                  {links.map((l) => (
                    <li key={l}>
                      <span className="cursor-default text-sm text-foreground/65">{l}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="space-y-3">
              <Link
                href="mailto:support@custech.com"
                className="block rounded-2xl border border-border bg-surface p-4 transition hover:border-primary"
              >
                <p className="text-sm font-medium text-foreground">We&apos;d love to help you</p>
                <p className="mt-1 text-sm text-foreground/65">support@custech.com</p>
              </Link>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-8 border-t border-border pt-10 md:flex-row md:items-end md:justify-between">
            <div>
              <BrandMark size={48} />
              <p className={`${display.className} mt-3 text-lg font-bold tracking-tight`}>Hire smart. Grow fast.</p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-foreground/60">
                CUS Tech empowers teams to drive talent-led growth with a candidate-first ATS.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Image
                src="/tt/6925605b055dce48dd851f87_app-store-ab0b8cede167cc62.webp"
                alt="App Store"
                width={120}
                height={40}
                className="h-10 w-auto"
              />
              <Image
                src="/tt/6925605b5107ec970e62566a_google-play-d09f9f35365c6c58.webp"
                alt="Google Play"
                width={135}
                height={40}
                className="h-10 w-auto"
              />
            </div>
          </div>
          <p className="mt-8 text-xs text-foreground/40">Copyright © CUS Tech. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
