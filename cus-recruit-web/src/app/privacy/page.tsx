import Link from "next/link";
import type { Metadata } from "next";

import { LandingFooter } from "@/components/home/landing/landing-footer";
import { LandingNavbar } from "@/components/home/landing/landing-navbar";
import { jakarta, jetbrains, MONO } from "@/components/home/landing/product-ui";

export const metadata: Metadata = {
  title: "Privacy Policy | CUS Recruit",
  description:
    "How CUS Recruit collects, protects, and manages candidate and recruiter data.",
};

const sections = [
  {
    title: "Overview",
    content:
      "CUS Recruit provides hiring infrastructure for recruiting teams and their candidates. This policy explains what personal data we collect, how we use it, how we protect it, and the choices available to you.",
  },
  {
    title: "Data we collect",
    content:
      "We may collect candidate contact details (name, email, phone), employment-related documents such as resumes, recruiter account information, and technical metadata required to operate the platform securely.",
  },
  {
    title: "How we use your data",
    content:
      "Data is used to process job applications, manage recruiting pipelines, communicate about hiring activity, improve platform reliability, and meet legal or security obligations. We do not sell personal data.",
  },
  {
    title: "Encryption and security",
    content:
      "Data is transmitted over HTTPS/TLS and stored in encrypted cloud infrastructure. Access is restricted to authorized systems and personnel. We apply industry-standard safeguards including encrypted connections, secure credential handling, and monitored infrastructure.",
  },
  {
    title: "Data retention and deletion",
    content:
      "We retain data only as long as needed for recruiting operations or legal requirements. Candidates may request access, correction, or deletion of their personal data by contacting us. Verified deletion requests are processed within a reasonable timeframe.",
  },
  {
    title: "Global privacy standards",
    content:
      "We follow core principles aligned with GDPR and CCPA frameworks, including transparency, purpose limitation, data minimization, and individual rights. Where required, we support data subject requests and maintain records of processing activities.",
  },
  {
    title: "Third-party services",
    content:
      "We may use trusted infrastructure providers for hosting, storage, and security. These providers are contractually required to protect data and process it only on our instructions.",
  },
  {
    title: "Contact",
    content:
      "For privacy questions or data deletion requests, contact privacy@cusrecruit.com. We will verify your identity before fulfilling sensitive requests.",
  },
];

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const RIGHTS = [
  "Request a copy of your personal data",
  "Ask us to correct inaccurate information",
  "Request deletion of your candidate profile",
  "Object to processing where applicable under local law",
];

export default function PrivacyPage() {
  return (
    <div
      className={`${jakarta.variable} ${jetbrains.variable} min-h-screen bg-[#fbfaf8] font-[family-name:var(--font-jakarta)] text-[#1c1b22] antialiased`}
    >
      <LandingNavbar />

      <main className="mx-auto flex w-full max-w-[1540px] flex-col gap-[clamp(56px,7vw,88px)] px-6 pb-12 pt-14 sm:px-10 sm:pt-20 lg:px-14">
        {/* Hero */}
        <section className="flex flex-col gap-6">
          <span
            className={`${MONO} flex items-center gap-2 self-start rounded-full border border-[#e7e6ec] bg-white px-3 py-[7px] text-[10px] font-bold tracking-[0.1em]`}
          >
            <span className="h-[7px] w-[7px] rounded-full bg-[#8b5cf6]" />
            LEGAL
          </span>
          <h1 className="text-[clamp(3rem,6.5vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.05em]">
            Privacy <span className="text-[#8b5cf6]">Policy.</span>
          </h1>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-[640px] text-[17px] leading-[1.6] text-[#5e5c68] [text-wrap:pretty]">
              This policy applies to candidates, recruiters, and visitors using CUS Recruit career pages and
              dashboard services. It explains what we collect, why, and the choices you have.
            </p>
            <span
              className={`${MONO} rounded-full bg-[#1c1b22] px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] text-white`}
            >
              LAST UPDATED · JULY 9, 2026
            </span>
          </div>
        </section>

        {/* Body */}
        <section className="grid items-start gap-10 lg:grid-cols-[280px_1fr] lg:gap-16">
          <nav className="flex flex-col gap-1 rounded-[22px] border border-[#e7e6ec] bg-white p-3 lg:sticky lg:top-24">
            <span className={`${MONO} px-3 pb-2 pt-1 text-[10px] font-bold tracking-[0.1em] text-[#5e5c68]`}>
              ON THIS PAGE
            </span>
            {sections.map((section, i) => (
              <a
                key={section.title}
                href={`#${slug(section.title)}`}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] text-[#5e5c68] transition hover:bg-[#f0eafe] hover:text-[#1c1b22]"
              >
                <span className={`${MONO} text-[10px] text-[#8b5cf6]`}>{String(i + 1).padStart(2, "0")}</span>
                {section.title}
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-4">
            {sections.map((section, i) => (
              <article
                key={section.title}
                id={slug(section.title)}
                className="scroll-mt-24 rounded-[22px] border border-[#e7e6ec] bg-white p-7 sm:p-9"
              >
                <div className="flex items-baseline gap-4">
                  <span className={`${MONO} text-[12px] font-bold text-[#8b5cf6]`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 className="text-[clamp(1.4rem,2.2vw,1.75rem)] font-bold tracking-[-0.03em]">{section.title}</h2>
                </div>
                <p className="mt-4 text-[16px] leading-[1.75] text-[#5e5c68]">{section.content}</p>
              </article>
            ))}

            <div className="rounded-[22px] bg-[#8b5cf6] p-7 text-white sm:p-9">
              <span className={`${MONO} text-[10px] font-bold tracking-[0.12em] text-white/80`}>
                YOUR RIGHTS AT A GLANCE
              </span>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {RIGHTS.map((r) => (
                  <li key={r} className="flex items-start gap-3 rounded-2xl bg-white/12 p-4 text-[15px] leading-[1.5]">
                    <span className="grid h-6 w-6 flex-none place-items-center rounded-md bg-white text-[11px] font-bold text-[#8b5cf6]">
                      ✓
                    </span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="flex flex-wrap items-center justify-between gap-8 rounded-[22px] bg-[#1c1b22] p-[clamp(2rem,5vw,3.5rem)] text-white">
          <div className="flex max-w-[620px] flex-col gap-4">
            <span className={`${MONO} text-[10px] font-bold tracking-[0.12em] text-[#c9bbf9]`}>PRIVACY QUESTIONS?</span>
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.02] tracking-[-0.045em]">
              We&rsquo;re happy to help.
            </h2>
            <p className="text-sm leading-[1.55] text-[#c9c7d1]">
              Email privacy@cusrecruit.com or browse the Help Center for more answers.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="mailto:privacy@cusrecruit.com"
              className="whitespace-nowrap rounded-full bg-[#8b5cf6] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#7a48ee]"
            >
              Email us →
            </a>
            <Link
              href="/help"
              className="whitespace-nowrap rounded-full border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Help Center
            </Link>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
