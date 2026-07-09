import type { JobSettings } from "@/lib/job-settings";
import type { CandidateStatus } from "@/models/candidate";
import type { EmploymentType, JobStatus, WorkType } from "@/models/job";

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
}

export interface Job {
  id: string;
  tenantId: string;
  slug: string;
  title: string;
  description: string;
  salaryRange: string;
  location: string;
  team: string;
  workType: WorkType;
  employmentType: EmploymentType;
  recruiter: string;
  requirementTags: string[];
  status: JobStatus;
  pinned: boolean;
  pinnedAt: Date | null;
  settings: JobSettings;
  createdAt: Date;
  updatedAt?: Date;
}

export interface Candidate {
  id: string;
  jobId: string;
  tenantId: string;
  name: string;
  email: string;
  phone: string;
  resumeUrl: string;
  status: CandidateStatus;
  createdAt: Date;
}

export interface JobWithCounts extends Job {
  tenantSlug: string;
  stageCounts: Record<CandidateStatus, number>;
}

export interface PipelineCandidate extends Candidate {
  initials: string;
  avatarColor: string;
  appliedAgo: string;
}

export interface JobPipeline {
  id: string;
  title: string;
  team: string;
  slug: string;
  tenantSlug: string;
  initials: string;
  color: string;
  candidates: Record<CandidateStatus, PipelineCandidate[]>;
}
