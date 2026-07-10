import { notFound } from "next/navigation";

import { CareerSitePublicPage } from "@/components/career-site/public/career-site-page";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeJob } from "@/lib/serialize";
import {
  getPageFromSnapshot,
  getPublishedCareerSite,
} from "@/lib/career-site/service";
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

  const publishedSite = await getPublishedCareerSite(String(tenant._id));
  const jobs = await JobModel.find({
    tenantId: String(tenant._id),
    status: "published",
  }).sort({ createdAt: -1 });

  const jobSummaries = jobs.map((job) => {
    const serialized = serializeJob(job);
    return {
      id: serialized.id,
      slug: serialized.slug,
      title: serialized.title,
      team: serialized.team,
      location: serialized.location,
      workType: serialized.workType,
    };
  });

  if (publishedSite?.published) {
    const homePage = getPageFromSnapshot(publishedSite.published, "home");
    if (homePage) {
      return (
        <CareerSitePublicPage
          tenantName={tenant.name}
          tenantSlug={tenant.slug}
          page={homePage}
          pages={publishedSite.published.pages}
          theme={publishedSite.published.theme}
          jobs={jobSummaries}
        />
      );
    }
  }

  return (
    <main className="noise-texture min-h-screen bg-background">
      <header className="glass-header">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <span className="flex items-center gap-2.5">
            <span className="brand-mark h-8 w-8 text-xs">
              {tenant.name.charAt(0)}
            </span>
            <span className="text-sm font-semibold tracking-tight text-foreground">{tenant.name}</span>
          </span>
          <span className="badge badge-neutral">Careers</span>
        </div>
      </header>

      <div className="gradient-mesh">
        <section className="mx-auto w-full max-w-6xl px-6 py-12">
          <div className="animate-fade-up">
            <p className="page-eyebrow">Open roles</p>
            <h1 className="page-title text-3xl md:text-4xl">Join {tenant.name}</h1>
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
              </div>
            ) : (
              jobs.map((job) => {
                const serialized = serializeJob(job);
                return (
                  <a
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
                  </a>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
