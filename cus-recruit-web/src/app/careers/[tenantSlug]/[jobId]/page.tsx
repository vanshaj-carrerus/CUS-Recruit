import Link from "next/link";
import { notFound } from "next/navigation";

import { CareerSitePublicPage } from "@/components/career-site/public/career-site-page";
import { PublicApplicationForm } from "@/components/careers/public-application-form";
import {
  getCareerJobTags,
  getPublishedCareerJob,
  toCareerJobContext,
} from "@/lib/careers";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeJob } from "@/lib/serialize";
import {
  getPageFromSnapshot,
  getPublishedCareerSite,
} from "@/lib/career-site/service";
import {
  createDefaultJobPage,
  getJobTemplatePage,
} from "@/lib/career-site/utils";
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
    if (customPage) {
      return (
        <CareerSitePublicPage
          tenantName={tenant.name}
          tenantSlug={tenant.slug}
          tenantLogoUrl={tenant.logoUrl}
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
  const jobContext = toCareerJobContext(job);

  if (publishedSite?.published) {
    const template =
      getJobTemplatePage(publishedSite.published.pages) ?? createDefaultJobPage();

    return (
      <CareerSitePublicPage
        tenantName={tenant.name}
        tenantSlug={tenant.slug}
        tenantLogoUrl={tenant.logoUrl}
        page={template}
        pages={publishedSite.published.pages}
        theme={publishedSite.published.theme}
        jobs={jobSummaries}
        jobContext={jobContext}
      />
    );
  }

  // Fallback when career site is not published yet
  const tags = getCareerJobTags(job);
  const descriptionLines = job.description
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <main className="min-h-screen bg-black text-white">
      <header className="border-b border-white/10 bg-black">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href={`/careers/${tenant.slug}`} className="flex items-center gap-2">
            {tenant.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tenant.logoUrl}
                alt={`${tenant.name} logo`}
                className="h-7 w-7 rounded-lg object-contain"
              />
            ) : (
              <span className="grid h-7 w-7 place-content-center rounded-lg bg-white text-xs font-bold text-black">
                {tenant.name.charAt(0)}
              </span>
            )}
            <span className="text-sm font-semibold text-white">{tenant.name}</span>
          </Link>
          <span className="text-xs font-medium text-white/45">Careers</span>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
              {[job.team, job.location].filter(Boolean).join(" · ") || "Open role"}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {job.title}
            </h1>
            <div className="mt-4 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/65"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-4 text-sm leading-7 text-white/65">
            {descriptionLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <p className="text-xs text-white/40">
            {formatEmploymentType(job.employmentType)} · {formatWorkType(job.workType)} ·{" "}
            {job.location || "Location flexible"}
          </p>
        </section>
        <aside className="rounded-2xl border border-white/10 bg-black">
          <PublicApplicationForm
            tenantSlug={tenant.slug}
            tenantName={tenant.name}
            jobId={job.id}
            jobTitle={job.title}
            jobTeam={job.team}
            jobLocation={job.location}
            jobSalaryRange={job.salaryRange}
            requirementTags={job.requirementTags}
            settings={job.settings}
            variant="embedded"
          />
        </aside>
      </div>
    </main>
  );
}
