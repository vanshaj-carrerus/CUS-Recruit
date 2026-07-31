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
          tenantLogoUrl={tenant.logoUrl}
          page={homePage}
          pages={publishedSite.published.pages}
          theme={publishedSite.published.theme}
          jobs={jobSummaries}
        />
      );
    }
  }

  return (
    <main className="noise-texture relative min-h-screen bg-background">
      <header className="glass-header sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <span className="flex items-center gap-3">
            {tenant.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tenant.logoUrl}
                alt={`${tenant.name} logo`}
                className="h-9 w-9 rounded-lg object-contain"
              />
            ) : (
              <span className="brand-mark h-9 w-9 text-sm">
                {tenant.name.charAt(0)}
              </span>
            )}
            <div>
              <p className="text-sm font-semibold tracking-tight text-foreground">
                {tenant.name}
              </p>
              <p className="text-[11px] font-medium text-foreground/40">Careers</p>
            </div>
          </span>
          <span className="badge badge-neutral">
            <span className="badge-dot bg-primary" />
            Open roles
          </span>
        </div>
      </header>

      <div className="gradient-mesh">
        <section className="mx-auto w-full max-w-6xl px-6 py-12 lg:py-16">
          <div className="animate-fade-up max-w-2xl">
            <p className="page-eyebrow">Careers at {tenant.name}</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground md:text-5xl md:leading-[1.1]">
              Join the team
            </h1>
            <p className="mt-4 text-sm leading-7 text-foreground/60 md:text-[15px]">
              Explore current opportunities and apply directly through our secure
              career portal.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {jobs.length === 0 ? (
              <div className="surface-card rounded-2xl p-12 text-center">
                <p className="text-sm font-medium text-foreground/50">
                  No published roles right now
                </p>
                <p className="mt-1 text-xs text-foreground/35">
                  Check back soon for new openings.
                </p>
              </div>
            ) : (
              jobs.map((job) => {
                const serialized = serializeJob(job);
                return (
                  <a
                    key={serialized.id}
                    href={`/careers/${tenant.slug}/${serialized.id}-${serialized.slug}`}
                    className="surface-card group block rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-primary/20 md:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="text-lg font-semibold tracking-tight text-foreground transition group-hover:text-primary">
                          {serialized.title}
                        </h2>
                        <p className="mt-1.5 text-sm text-foreground/50">
                          {serialized.team} · {formatWorkType(serialized.workType)} ·{" "}
                          {serialized.location}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                        View role
                        <svg
                          className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                          aria-hidden
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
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
