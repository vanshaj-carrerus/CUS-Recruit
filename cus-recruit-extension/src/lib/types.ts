export type CandidateStatus = "Connected" | "Sourced" | "Lead" | "Inbox";

export type PipelineStatus =
  | "applied"
  | "screening"
  | "interview"
  | "offered"
  | "hired";

export const PIPELINE_STATUSES: { value: PipelineStatus; label: string }[] = [
  { value: "applied", label: "Applied (Lead)" },
  { value: "screening", label: "Screening (Sourced)" },
  { value: "interview", label: "Interview (Connected)" },
  { value: "offered", label: "Offered" },
  { value: "hired", label: "Hired" },
];

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type SessionTenant = {
  id: string;
  name: string;
  slug: string;
};

export type ExtensionSession = {
  authenticated: boolean;
  apiBase: string;
  user: SessionUser | null;
  tenant: SessionTenant | null;
  syncedAt: number;
};

export type Workspace = {
  id: string;
  name: string;
};

export type JobOption = {
  id: string;
  title: string;
  team?: string;
};

export type CandidateJob = {
  id: string;
  title: string;
  status: string;
  selected: boolean;
};

export type Comment = {
  id: string;
  author: string;
  body: string;
  createdAt: string;
};

export type Candidate = {
  id: string;
  jobId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  phoneCountryCode: string;
  linkedinUrl: string;
  locations: string[];
  department: string;
  role: string;
  tags: string[];
  expectedSalary: number | null;
  salaryCurrency: string;
  status: CandidateStatus;
  pipelineStatus: PipelineStatus;
  rating: number;
  jobs: CandidateJob[];
  resumeUrl: string;
  resumeName: string | null;
  comments: Comment[];
  notes: string;
  nurtured: boolean;
  meetingAt: string;
  avatarColor: string;
};

export function getFullName(c: Candidate) {
  return `${c.firstName} ${c.lastName}`.trim();
}

export function getInitials(c: Candidate) {
  const a = c.firstName?.charAt(0) ?? "";
  const b = c.lastName?.charAt(0) ?? "";
  return `${a}${b}`.toUpperCase() || "?";
}

export function toUiStatus(pipeline: string): CandidateStatus {
  switch (pipeline) {
    case "screening":
      return "Sourced";
    case "interview":
    case "offered":
    case "hired":
      return "Connected";
    default:
      return "Lead";
  }
}

export function candidateToPatchBody(c: Candidate) {
  return {
    jobId: c.jobId,
    firstName: c.firstName,
    lastName: c.lastName,
    name: getFullName(c),
    email: c.email,
    phone: c.phone,
    phoneCountryCode: c.phoneCountryCode,
    linkedinUrl: c.linkedinUrl,
    preferredLocations: c.locations,
    expectedSalary: c.expectedSalary,
    salaryCurrency: c.salaryCurrency,
    department: c.department,
    role: c.role,
    tags: c.tags,
    rating: c.rating,
    comments: c.comments,
    notes: c.notes,
    nurtured: c.nurtured,
    meetingAt: c.meetingAt,
    status: c.pipelineStatus,
    resumeUrl: c.resumeUrl,
  };
}
