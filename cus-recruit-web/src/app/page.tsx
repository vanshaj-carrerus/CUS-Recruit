import Link from "next/link";

import { MarketingHomePage } from "@/components/home/marketing-home-page";

export default function Home() {
  return <MarketingHomePage />;
}

// credit card ki price? fees? yearly fees?

/** Previous homepage — kept (not deleted) for reference / fallback. */
export function ClassicHomePage() {
  return (
    <main className="noise-texture relative min-h-screen overflow-hidden bg-background">
      <div className="gradient-mesh pointer-events-none absolute inset-0" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-20 px-6 py-20 md:py-28">
        <header className="animate-fade-up mx-auto max-w-3xl text-center">
          <p className="page-eyebrow">Future ATS Platform</p>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-foreground md:text-6xl">
            Hiring infrastructure built for teams that move fast.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-foreground/55 md:text-lg">
            Create roles, share application links on LinkedIn, manage pipelines with
            clarity, and deliver a premium candidate experience — all from one platform.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/login" className="btn-primary rounded-xl px-7 py-3.5 text-sm font-semibold text-white">
              Sign in
            </Link>
            <Link href="/careers/demo-company" className="btn-secondary rounded-xl px-7 py-3.5 text-sm font-semibold">
              View Career Page
            </Link>
          </div>
        </header>

        <section className="animate-fade-up-delay grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Structured job creation",
              description:
                "Define every role field — title, salary, requirements, and tags — then publish in one flow.",
            },
            {
              title: "Pipeline at a glance",
              description:
                "Track every candidate stage with visual clarity — applied through hired.",
            },
            {
              title: "LinkedIn-ready apply links",
              description:
                "Copy a public career URL for each role and paste it into LinkedIn job posts.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="surface-card group rounded-2xl p-7 transition duration-300 hover:shadow-[0_12px_40px_-16px_rgba(var(--primary-shadow),0.18)]"
            >
              <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <div className="h-1.5 w-6 rounded-full bg-primary transition group-hover:w-8" />
              </div>
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                {item.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-foreground/55">
                {item.description}
              </p>
            </article>
          ))}
        </section>

        <footer className="border-t border-border/60 pt-10 text-center text-sm text-foreground/45">
          <Link href="/privacy" className="font-medium text-primary/80 transition hover:text-primary hover:underline">
            Privacy Policy
          </Link>
        </footer>
      </div>
    </main>
  );
}
