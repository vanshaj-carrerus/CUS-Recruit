import Link from "next/link";
import { notFound } from "next/navigation";

import { CareerSitePublicPage } from "@/components/career-site/public/career-site-page";
import { PublicApplicationForm } from "@/components/careers/public-application-form";
import { getCareerJobTags, getPublishedCareerJob } from "@/lib/careers";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeJob } from "@/lib/serialize";
import {
  getPageFromSnapshot,
  getPublishedCareerSite,
} from "@/lib/career-site/service";
import { getTenantBySlug } from "@/lib/tenant";
import { JobModel } from "@/models/job";

interface CareersSlugPageProps {
  params: Promise<{
    tenantSlug: string;
    jobId: string;
  }>;
}

function formatWorkType(value: string) {
  if (value === "onsite") return "On-site";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatEmploymentType(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("-");
}

export default async function CareersSlugPage({ params }: CareersSlugPageProps) {
  const { tenantSlug, jobId: slug } = await params;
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
    const customPage = getPageFromSnapshot(publishedSite.published, slug);
    if (customPage && customPage.slug !== "home") {
      return (
        <CareerSitePublicPage
          tenantName={tenant.name}
          tenantSlug={tenant.slug}
          page={customPage}
          pages={publishedSite.published.pages}
          theme={publishedSite.published.theme}
          jobs={jobSummaries}
        />
      );
    }
  }

  const careerJob = await getPublishedCareerJob(tenantSlug, slug);
  if (!careerJob) {
    notFound();
  }

  const { job } = careerJob;
  const tags = getCareerJobTags(job);
  const descriptionLines = job.description
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href={`/careers/${tenant.slug}`} className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-content-center rounded-lg bg-primary text-xs font-bold text-white">
              {tenant.name.charAt(0)}
            </span>
            <span className="text-sm font-semibold text-foreground">{tenant.name}</span>
          </Link>
          <span className="text-xs font-medium text-foreground/45">Careers</span>
        </div>
      </header>

      <div className="gradient-mesh">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[1.5fr_1fr] lg:py-14">
          <section className="animate-fade-up surface-card rounded-xl border border-border p-8 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {job.team || "Open role"}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              {job.title}
            </h1>
            <div className="mt-4 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-foreground/60"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-8 space-y-4 text-sm leading-7 text-foreground/65">
              {descriptionLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-secondary/60 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-foreground/45">
                  Team
                </p>
                <p className="mt-1.5 text-sm font-semibold text-foreground">
                  {job.team || "General"}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-secondary/60 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-foreground/45">
                  Compensation
                </p>
                <p className="mt-1.5 text-sm font-semibold text-foreground">
                  {job.salaryRange || "Competitive"}
                </p>
              </div>
            </div>

            {job.requirementTags.length > 0 && (
              <div className="mt-10">
                <h2 className="text-base font-semibold text-foreground">Requirements</h2>
                <ul className="mt-3 space-y-2.5 text-sm leading-7 text-foreground/65">
                  {job.requirementTags.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-10 rounded-lg border border-border bg-muted/50 p-4 text-xs leading-6 text-foreground/50">
              <p>
                {formatEmploymentType(job.employmentType)} · {formatWorkType(job.workType)} ·{" "}
                {job.location || "Location flexible"}
              </p>
              <p className="mt-2">
                By applying, you agree to our{" "}
                <Link href="/privacy" className="font-medium text-primary hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </section>

          <aside className="animate-fade-up-delay h-fit lg:sticky lg:top-8">
            <PublicApplicationForm tenantSlug={tenant.slug} jobId={job.id} />
          </aside>
        </div>
      </div>
    </main>
  );
}
