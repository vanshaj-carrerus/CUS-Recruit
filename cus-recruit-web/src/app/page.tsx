import Link from "next/link";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <div className="gradient-mesh pointer-events-none absolute inset-0" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 py-20 md:py-28">
        <header className="animate-fade-up mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Future ATS Platform
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-6xl">
            Hiring infrastructure built for teams that move fast.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-foreground/60 md:text-lg">
            Create roles, share application links on LinkedIn, manage pipelines with
            clarity, and deliver a premium candidate experience — all from one platform.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-[0_4px_14px_-4px_rgba(79,70,229,0.5)] transition hover:-translate-y-px hover:shadow-[0_6px_20px_-4px_rgba(79,70,229,0.55)]"
            >
              Open Dashboard
            </Link>
            <Link
              href="/careers/demo-company"
              className="rounded-lg border border-border bg-white px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
            >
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
              className="surface-card rounded-xl border border-border p-6 transition hover:shadow-[0_8px_30px_-12px_rgba(15,23,42,0.12)]"
            >
              <div className="mb-4 h-1 w-8 rounded-full bg-primary" />
              <h2 className="text-base font-semibold text-foreground">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/55">
                {item.description}
              </p>
            </article>
          ))}
        </section>

        <footer className="border-t border-border pt-8 text-center text-sm text-foreground/50">
          <Link href="/privacy" className="font-medium text-primary hover:underline">
            Privacy Policy
          </Link>
        </footer>
      </div>
    </main>
  );
}
