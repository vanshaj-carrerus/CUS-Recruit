import type { Permission } from "@/lib/permissions";
import type { JobSettings } from "@/lib/job-settings";
import type { CandidateStatus } from "@/models/candidate";
import type { EmploymentType, JobStatus, WorkType } from "@/models/job";
import type { UserRole, UserStatus } from "@/models/user";
import type { TenantStatus } from "@/models/tenant";

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  themeColor: string | null;
  logoUrl: string | null;
  createdAt: Date;
}

export interface CompanyWithAdmin extends Tenant {
  adminEmail: string | null;
  adminName: string | null;
  adminStatus: UserStatus | null;
  invitePending: boolean;
}

export interface CompanyDetailStats {
  memberCount: number;
  jobCount: number;
  publishedJobCount: number;
  applicationCount: number;
  pendingInvites: number;
}

export interface CompanyJobSummary {
  id: string;
  title: string;
  slug: string;
  status: JobStatus;
  team: string;
  createdAt: Date;
  applicationCount: number;
}

export interface CompanyMemberSummary {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  invitePending: boolean;
  createdAt: Date;
}

export interface CompanyDetail extends CompanyWithAdmin {
  deactivatedAt: Date | null;
  stats: CompanyDetailStats;
  members: CompanyMemberSummary[];
  jobs: CompanyJobSummary[];
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  tenantId: string | null;
  status: UserStatus;
  permissions: Permission[];
}

export interface TeamMember {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  permissions: Permission[];
  createdAt: Date;
  invitePending: boolean;
}

export interface InvitePreview {
  email: string;
  name: string;
  companyName: string;
  expiresAt: Date;
}

export interface JobFormData {
  title: string;
  team: string;
  description: string;
  location: string;
  workType: WorkType;
  employmentType: EmploymentType;
  salaryRange: string;
  recruiter: string;
  requirementTags: string[];
  status: JobStatus;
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
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  phoneCountryCode: string;
  linkedinUrl: string;
  coverLetter: string;
  resumeUrl: string;
  additionalFileUrls: string[];
  videoUrl: string;
  yearsExperience: number | null;
  expectedSalary: number | null;
  salaryCurrency: string;
  salaryPeriod: "monthly" | "yearly";
  education: string;
  workAuthorized: boolean | null;
  preferredLocations: string[];
  screeningAnswers: Record<string, unknown>;
  department?: string;
  role?: string;
  skills: string[];
  tags: string[];
  rating: number;
  matchScore: number | null;
  matchScoreReason: string;
  scoredAt: Date | null;
  status: CandidateStatus;
  source: "application" | "manual";
  notes: string;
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
