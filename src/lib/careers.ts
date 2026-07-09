import { notFound } from "next/navigation";

import { connectToDatabase } from "@/lib/mongodb";
import { serializeJob, serializeTenant } from "@/lib/serialize";
import { getTenantBySlug } from "@/lib/tenant";
import { JobModel } from "@/models/job";

export async function getPublishedCareerJob(tenantSlug: string, jobSlug: string) {
  await connectToDatabase();

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) {
    return null;
  }

  const job = await JobModel.findOne({
    tenantId: String(tenant._id),
    slug: jobSlug.toLowerCase(),
    status: "published",
  });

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
