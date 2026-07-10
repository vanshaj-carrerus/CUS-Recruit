import { NextResponse } from "next/server";

import { DEFAULT_TENANT_SLUG } from "@/lib/constants";
import { connectToDatabase } from "@/lib/mongodb";
import {
  serializeCandidate,
  serializeJob,
  serializeTenant,
} from "@/lib/serialize";
import { emptyCandidatesByStage } from "@/lib/stages";
import { formatRelativeTime } from "@/lib/time";
import { ensureDefaultTenant } from "@/lib/tenant";
import { CandidateModel } from "@/models/candidate";
import { JobModel } from "@/models/job";

const avatarColors = [
  "bg-rose-100 text-rose-600",
  "bg-amber-100 text-amber-600",
  "bg-sky-100 text-sky-600",
  "bg-violet-100 text-violet-600",
  "bg-emerald-100 text-emerald-600",
  "bg-pink-100 text-pink-600",
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const jobIdFilter = searchParams.get("jobId");

    const tenant = await ensureDefaultTenant();
    await connectToDatabase();

    const jobQuery: Record<string, unknown> = { tenantId: String(tenant._id) };
    if (jobIdFilter) {
      jobQuery._id = jobIdFilter;
    }

    const jobs = await JobModel.find(jobQuery).sort({
      createdAt: -1,
    });
    const candidates = await CandidateModel.find({
      tenantId: String(tenant._id),
    }).sort({ createdAt: -1 });

    const jobsById = new Map(jobs.map((job) => [String(job._id), job]));

    const pipelines = jobs.map((job, index) => {
      const grouped = emptyCandidatesByStage();
      const jobCandidates = candidates.filter(
        (candidate) => candidate.jobId === String(job._id),
      );

      for (const [candidateIndex, candidate] of jobCandidates.entries()) {
        const serialized = serializeCandidate(candidate);
        grouped[candidate.status].push({
          ...serialized,
          initials: getInitials(candidate.name),
          avatarColor:
            avatarColors[(index + candidateIndex) % avatarColors.length],
          appliedAgo: formatRelativeTime(candidate.createdAt),
        });
      }

      return {
        id: String(job._id),
        title: job.title,
        team: job.team || "General",
        slug: job.slug,
        tenantSlug: tenant.slug || DEFAULT_TENANT_SLUG,
        initials: job.title.charAt(0).toUpperCase(),
        color: avatarColors[index % avatarColors.length],
        candidates: grouped,
      };
    });

    return NextResponse.json({
      tenant: serializeTenant(tenant),
      pipelines,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to load applications.", error: message },
      { status: 500 },
    );
  }
}
