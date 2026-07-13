import { notFound } from "next/navigation";

import { connectToDatabase } from "@/lib/mongodb";
import { parseCareerJobParam } from "@/lib/career-site/job-path";
import { serializeJob, serializeTenant } from "@/lib/serialize";
import { getTenantBySlug } from "@/lib/tenant";
import { JobModel } from "@/models/job";

export async function getPublishedCareerJob(tenantSlug: string, jobParam: string) {
  await connectToDatabase();

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) {
    return null;
  }

  const { id, slug } = parseCareerJobParam(jobParam);
  const tenantId = String(tenant._id);

  let job = null;

  if (id && /^[a-f0-9]{24}$/i.test(id)) {
    job = await JobModel.findOne({
      _id: id,
      tenantId,
      status: "published",
    });
  }

  if (!job) {
    job = await JobModel.findOne({
      tenantId,
      slug,
      status: "published",
    });
  }

  if (!job) {
    return null;
  }

  return {
    tenant: serializeTenant(tenant),
    job: serializeJob(job),
  };
}

export async function requirePublishedCareerJob(
  tenantSlug: string,
  jobSlug: string,
) {
  const data = await getPublishedCareerJob(tenantSlug, jobSlug);
  if (!data) {
    notFound();
  }
  return data;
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

export function getCareerJobTags(job: {
  employmentType: string;
  workType: string;
  location: string;
  requirementTags: string[];
}) {
  const tags = [
    formatEmploymentType(job.employmentType),
    formatWorkType(job.workType),
  ];

  if (job.location) {
    tags.push(job.location);
  }

  return [...tags, ...job.requirementTags];
}

export function toCareerJobContext(job: {
  id: string;
  slug: string;
  title: string;
  description: string;
  salaryRange: string;
  location: string;
  team: string;
  workType: string;
  employmentType: string;
  recruiter: string;
  requirementTags: string[];
  settings?: import("@/lib/job-settings").JobSettings;
}) {
  return {
    id: job.id,
    slug: job.slug,
    title: job.title,
    description: job.description,
    salaryRange: job.salaryRange,
    location: job.location,
    team: job.team,
    workType: job.workType,
    employmentType: job.employmentType,
    recruiter: job.recruiter,
    requirementTags: job.requirementTags,
    settings: job.settings,
  };
}
