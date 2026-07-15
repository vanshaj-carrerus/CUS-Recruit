import type { Candidate, PipelineStatus } from "../lib/types";
import { toUiStatus } from "../lib/types";

const colors = [
  "bg-[#41526b]",
  "bg-[#3f5a4f]",
  "bg-[#6a5040]",
  "bg-[#564e6f]",
  "bg-[#3f5762]",
  "bg-[#6a4548]",
  "bg-[#4a5a3c]",
  "bg-[#485364]",
];

function colorFor(index: number) {
  return colors[index % colors.length];
}

export const DEPARTMENTS = [
  "Marketing & PR",
  "Engineering",
  "Sales",
  "Product",
  "People",
  "Operations",
  "General",
];

export const ROLES = [
  "Marketing Manager",
  "Account Manager",
  "Software Engineer",
  "Product Designer",
  "Sales Lead",
  "Recruiter",
  "Candidate",
];

export const TAG_OPTIONS = [
  "Referral",
  "Passive",
  "Senior",
  "Remote",
  "Urgent",
  "Warm",
  "Nurture",
];

export const CURRENCIES = ["USD", "EUR", "GBP", "SEK", "SGD", "INR", "AUD"];

export function mapApiCandidate(
  raw: Record<string, unknown>,
  jobTitle?: string,
  index = 0,
): Candidate {
  const name = String(raw.name ?? "");
  const parts = name.trim().split(/\s+/);
  const firstName = String(raw.firstName || parts[0] || "");
  const lastName = String(raw.lastName || parts.slice(1).join(" ") || "");
  const statusKey = String(raw.status ?? "applied") as PipelineStatus;
  const resumeUrl = String(raw.resumeUrl ?? "");
  const jobId = String(raw.jobId ?? "");
  const title = jobTitle || String(raw.role || "Candidate");

  const commentsRaw = Array.isArray(raw.comments) ? raw.comments : [];
  const comments = commentsRaw.map((c) => {
    const item = c as Record<string, unknown>;
    return {
      id: String(item.id ?? crypto.randomUUID()),
      author: String(item.author ?? "You"),
      body: String(item.body ?? ""),
      createdAt: String(item.createdAt ?? new Date().toISOString()),
    };
  });

  return {
    id: String(raw.id ?? raw._id ?? crypto.randomUUID()),
    jobId,
    firstName,
    lastName,
    email: String(raw.email ?? ""),
    phone: String(raw.phone ?? ""),
    phoneCountryCode: String(raw.phoneCountryCode || "+46"),
    linkedinUrl: String(raw.linkedinUrl ?? ""),
    locations: Array.isArray(raw.preferredLocations)
      ? (raw.preferredLocations as string[])
      : [],
    department: String(raw.department || "General"),
    role: String(raw.role || title),
    tags: Array.isArray(raw.tags) ? (raw.tags as string[]) : [],
    expectedSalary:
      typeof raw.expectedSalary === "number" ? raw.expectedSalary : null,
    salaryCurrency: String(raw.salaryCurrency || "USD"),
    status: toUiStatus(statusKey),
    pipelineStatus: statusKey,
    rating: typeof raw.rating === "number" ? raw.rating : 0,
    jobs: jobId
      ? [
          {
            id: jobId,
            title,
            status: statusKey,
            selected: true,
          },
        ]
      : [],
    resumeUrl,
    resumeName: resumeUrl ? resumeUrl.split("/").pop() ?? null : null,
    comments,
    notes: String(raw.notes ?? ""),
    nurtured: Boolean(raw.nurtured),
    meetingAt: String(raw.meetingAt ?? ""),
    avatarColor: colorFor(index),
  };
}
