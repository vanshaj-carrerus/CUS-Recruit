import Link from "next/link";
import { notFound } from "next/navigation";

import { connectToDatabase } from "@/lib/mongodb";
import { serializeJob } from "@/lib/serialize";
import { getTenantBySlug } from "@/lib/tenant";
import { JobModel } from "@/models/job";

interface CareersIndexPageProps {
  params: Promise<{ tenantSlug: string }>;
}

function formatWorkType(value: string) {
  if (value === "onsite") return "On-site";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default async function CareersIndexPage({ params }: CareersIndexPageProps) {
  const { tenantSlug } = await params;
  const tenant = await getTenantBySlug(tenantSlug);

  if (!tenant) {
    notFound();
  }

  await connectToDatabase();

  const jobs = await JobModel.find({
    tenantId: String(tenant._id),
    status: "published",
  }).sort({ createdAt: -1 });

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-content-center rounded-lg bg-primary text-xs font-bold text-white">
              C
            </span>
            <span className="text-sm font-semibold text-foreground">{tenant.name}</span>
          </Link>
          <span className="text-xs font-medium text-foreground/45">Careers</span>
        </div>
      </header>

      <div className="gradient-mesh">
        <section className="mx-auto w-full max-w-6xl px-6 py-12">
          <div className="animate-fade-up">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Open roles
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              Join {tenant.name}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-foreground/60">
              Explore current opportunities and apply directly through our secure career portal.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            {jobs.length === 0 ? (
              <div className="surface-card rounded-xl border border-border p-10 text-center">
                <p className="text-sm font-medium text-foreground/50">
                  No published roles right now
                </p>
                <p className="mt-1 text-xs text-foreground/40">
                  Check back soon for new openings.
                </p>
              </div>
            ) : (
              jobs.map((job) => {
                const serialized = serializeJob(job);
                return (
                  <Link
                    key={serialized.id}
                    href={`/careers/${tenant.slug}/${serialized.slug}`}
                    className="surface-card block rounded-xl border border-border p-6 transition hover:shadow-[0_8px_30px_-12px_rgba(15,23,42,0.12)]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-semibold text-foreground">
                          {serialized.title}
                        </h2>
                        <p className="mt-1 text-sm text-foreground/50">
                          {serialized.team} · {formatWorkType(serialized.workType)} ·{" "}
                          {serialized.location}
                        </p>
                      </div>
                      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                        View role
                      </span>
                    </div>
                  </Link>
                );
              })
            )}
          </div>

          <footer className="mt-12 border-t border-border pt-6 text-center text-xs text-foreground/45">
            <Link href="/privacy" className="font-medium text-primary hover:underline">
              Privacy Policy
            </Link>
          </footer>
        </section>
      </div>
    </main>
  );
}
