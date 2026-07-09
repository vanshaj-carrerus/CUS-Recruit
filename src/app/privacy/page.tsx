import Link from "next/link";
import type { Metadata } from "next";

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

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-content-center rounded-lg bg-primary text-xs font-bold text-white">
              C
            </span>
            <span className="text-sm font-semibold text-foreground">CUS Recruit</span>
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground/70 transition hover:bg-muted"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <div className="gradient-mesh">
        <section className="mx-auto w-full max-w-4xl px-6 py-12 md:py-16">
          <div className="animate-fade-up surface-card rounded-xl border border-border p-8 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Legal
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              Privacy Policy
            </h1>
            <p className="mt-4 text-sm leading-7 text-foreground/60">
              Last updated: July 9, 2026. This policy applies to candidates, recruiters,
              and visitors using CUS Recruit career pages and dashboard services.
            </p>

            <div className="mt-10 space-y-8">
              {sections.map((section) => (
                <div key={section.title}>
                  <h2 className="text-base font-semibold text-foreground">
                    {section.title}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-foreground/65">
                    {section.content}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 rounded-lg border border-border bg-secondary/50 p-5">
              <p className="text-sm font-semibold text-foreground">
                Your rights at a glance
              </p>
              <ul className="mt-3 space-y-2 text-sm leading-7 text-foreground/65">
                <li>Request a copy of your personal data</li>
                <li>Ask us to correct inaccurate information</li>
                <li>Request deletion of your candidate profile</li>
                <li>Object to processing where applicable under local law</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
