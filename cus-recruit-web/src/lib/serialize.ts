import { mergeJobSettings } from "@/lib/job-settings";
import { getEffectivePermissions } from "@/lib/permissions";
import { emptyStageCounts, type PipelineStage } from "@/lib/stages";

export function serializeTenant(tenant: {
  _id: unknown;
  name: string;
  slug: string;
  status?: string;
  themeColor?: string | null;
  logoUrl?: string | null;
  createdAt: Date;
}) {
  return {
    id: String(tenant._id),
    name: tenant.name,
    slug: tenant.slug,
    status: tenant.status === "deactivated" ? "deactivated" : "active",
    themeColor: tenant.themeColor ?? null,
    logoUrl: tenant.logoUrl ?? null,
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
  firstName?: string;
  lastName?: string;
  email: string;
  phone: string;
  phoneCountryCode?: string;
  linkedinUrl?: string;
  coverLetter?: string;
  resumeUrl: string;
  additionalFileUrls?: string[];
  videoUrl?: string;
  yearsExperience?: number | null;
  expectedSalary?: number | null;
  salaryCurrency?: string;
  salaryPeriod?: string;
  education?: string;
  workAuthorized?: boolean | null;
  preferredLocations?: string[];
  screeningAnswers?: Record<string, unknown>;
  department?: string;
  role?: string;
  skills?: string[];
  tags?: string[];
  rating?: number;
  matchScore?: number | null;
  matchScoreReason?: string;
  scoredAt?: Date | null;
  comments?: Array<{
    id: string;
    author: string;
    body: string;
    createdAt: string;
  }>;
  nurtured?: boolean;
  meetingAt?: string;
  status: PipelineStage;
  source?: string;
  notes?: string;
  createdAt: Date;
  updatedAt?: Date;
}) {
  return {
    id: String(candidate._id),
    jobId: candidate.jobId,
    tenantId: candidate.tenantId,
    name: candidate.name,
    firstName: candidate.firstName ?? "",
    lastName: candidate.lastName ?? "",
    email: candidate.email,
    phone: candidate.phone,
    phoneCountryCode: candidate.phoneCountryCode ?? "",
    linkedinUrl: candidate.linkedinUrl ?? "",
    coverLetter: candidate.coverLetter ?? "",
    resumeUrl: candidate.resumeUrl,
    additionalFileUrls: candidate.additionalFileUrls ?? [],
    videoUrl: candidate.videoUrl ?? "",
    yearsExperience: candidate.yearsExperience ?? null,
    expectedSalary: candidate.expectedSalary ?? null,
    salaryCurrency: candidate.salaryCurrency ?? "",
    salaryPeriod: (candidate.salaryPeriod === "monthly"
      ? "monthly"
      : "yearly") as "monthly" | "yearly",
    education: candidate.education ?? "",
    workAuthorized: candidate.workAuthorized ?? null,
    preferredLocations: candidate.preferredLocations ?? [],
    screeningAnswers: candidate.screeningAnswers ?? {},
    department: candidate.department ?? "",
    role: candidate.role ?? "",
    skills: candidate.skills ?? [],
    tags: candidate.tags ?? [],
    rating: typeof candidate.rating === "number" ? candidate.rating : 0,
    matchScore:
      typeof candidate.matchScore === "number" ? candidate.matchScore : null,
    matchScoreReason: candidate.matchScoreReason ?? "",
    scoredAt: candidate.scoredAt ?? null,
    comments: candidate.comments ?? [],
    nurtured: Boolean(candidate.nurtured),
    meetingAt: candidate.meetingAt ?? "",
    status: candidate.status,
    source: (candidate.source === "manual" ? "manual" : "application") as
      | "application"
      | "manual",
    notes: candidate.notes ?? "",
    createdAt: candidate.createdAt,
    updatedAt: candidate.updatedAt ?? candidate.createdAt,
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
