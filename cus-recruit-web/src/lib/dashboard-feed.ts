import { formatRelativeTime } from "@/lib/time";
import type { CandidateStatus } from "@/models/candidate";

const AVATAR_COLORS = [
  "bg-rose-100 text-rose-600",
  "bg-amber-100 text-amber-600",
  "bg-sky-100 text-sky-600",
  "bg-violet-100 text-violet-600",
  "bg-emerald-100 text-emerald-600",
  "bg-pink-100 text-pink-600",
];

export type DashboardFeedItem = {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  jobId: string;
  jobTitle: string;
  status: CandidateStatus;
  appliedAgo: string;
  tags: string[];
  matchScore: number | null;
  badge: "AI+" | "NEW" | "PRO" | null;
  resumeUrl: string;
  createdAt: number;
};

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function avatarColorFor(name: string, salt = 0) {
  let hash = salt;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash + name.charCodeAt(i) * (i + 1)) % AVATAR_COLORS.length;
  }
  return AVATAR_COLORS[hash];
}

export function resolveMatchScore(candidate: {
  matchScore?: number | null;
  rating?: number | null;
}): number | null {
  if (typeof candidate.matchScore === "number" && Number.isFinite(candidate.matchScore)) {
    return Math.max(0, Math.min(100, Math.round(candidate.matchScore)));
  }
  if (typeof candidate.rating === "number" && candidate.rating > 0) {
    return Math.round((candidate.rating / 5) * 100);
  }
  return null;
}

export function resolveFeedBadge(
  candidate: { matchScore?: number | null; rating?: number | null; tags?: string[] },
  createdAt: number,
): DashboardFeedItem["badge"] {
  const ageMs = Date.now() - createdAt;
  if (ageMs < 24 * 60 * 60 * 1000) return "NEW";
  if (typeof candidate.matchScore === "number" && candidate.matchScore >= 80) return "AI+";
  if (typeof candidate.rating === "number" && candidate.rating >= 4) return "AI+";
  if ((candidate.tags?.length ?? 0) >= 3) return "PRO";
  return null;
}

export function toDashboardFeedItem(input: {
  id: string;
  name: string;
  jobId: string;
  jobTitle: string;
  status: CandidateStatus;
  createdAt: Date | string;
  resumeUrl?: string;
  tags?: string[];
  jobTags?: string[];
  matchScore?: number | null;
  rating?: number | null;
  colorSalt?: number;
}): DashboardFeedItem {
  const createdAt = new Date(input.createdAt).getTime();
  const tags = (input.tags?.length ? input.tags : input.jobTags ?? []).slice(0, 3);
  const matchScore = resolveMatchScore(input);

  return {
    id: input.id,
    name: input.name,
    initials: getInitials(input.name),
    avatarColor: avatarColorFor(input.name, input.colorSalt ?? 0),
    jobId: input.jobId,
    jobTitle: input.jobTitle,
    status: input.status,
    appliedAgo: formatRelativeTime(input.createdAt),
    tags,
    matchScore,
    badge: resolveFeedBadge({ ...input, tags }, createdAt),
    resumeUrl: input.resumeUrl ?? "",
    createdAt,
  };
}
