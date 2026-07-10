import { mergeJobSettings } from "@/lib/job-settings";
import { getEffectivePermissions } from "@/lib/permissions";
import { emptyStageCounts, type PipelineStage } from "@/lib/stages";

export function serializeTenant(tenant: {
  _id: unknown;
  name: string;
  slug: string;
  status?: string;
  createdAt: Date;
}) {
  return {
    id: String(tenant._id),
    name: tenant.name,
    slug: tenant.slug,
    status: tenant.status === "deactivated" ? "deactivated" : "active",
    createdAt: tenant.createdAt,
  };
}

export function serializeUser(user: {
  _id: unknown;
  email: string;
  name: string;
  role: string;
  tenantId?: string | null;
  status: string;
  permissions?: string[];
}) {
  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role,
    tenantId: user.tenantId ?? null,
    status: user.status,
    permissions: getEffectivePermissions({
      role: user.role,
      permissions: user.permissions,
    }),
  };
}

export function serializeJob(job: {
  _id: unknown;
  tenantId: string;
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
  status: string;
  pinned?: boolean;
  pinnedAt?: Date | null;
  settings?: unknown;
  createdAt: Date;
  updatedAt?: Date;
}) {
  return {
    id: String(job._id),
    tenantId: job.tenantId,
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
    status: job.status,
    pinned: job.pinned ?? false,
    pinnedAt: job.pinnedAt ?? null,
    settings: mergeJobSettings(
      job.settings as Parameters<typeof mergeJobSettings>[0],
    ),
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}

export function serializeCandidate(candidate: {
  _id: unknown;
  jobId: string;
  tenantId: string;
  name: string;
  email: string;
  phone: string;
  resumeUrl: string;
  status: PipelineStage;
  source?: string;
  notes?: string;
  createdAt: Date;
}) {
  return {
    id: String(candidate._id),
    jobId: candidate.jobId,
    tenantId: candidate.tenantId,
    name: candidate.name,
    email: candidate.email,
    phone: candidate.phone,
    resumeUrl: candidate.resumeUrl,
    status: candidate.status,
    source: (candidate.source === "manual" ? "manual" : "application") as "application" | "manual",
    notes: candidate.notes ?? "",
    createdAt: candidate.createdAt,
  };
}

export function buildStageCounts(
  candidates: Array<{ status: PipelineStage }>,
) {
  const counts = emptyStageCounts();

  for (const candidate of candidates) {
    counts[candidate.status] += 1;
  }

  return counts;
}
