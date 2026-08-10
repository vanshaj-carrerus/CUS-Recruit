import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { toDashboardFeedItem } from "@/lib/dashboard-feed";
import { connectToDatabase } from "@/lib/mongodb";
import { isExcludedFromActivePipeline, STAGE_KEYS, type PipelineStage } from "@/lib/stages";
import { CANDIDATE_STATUS, CandidateModel } from "@/models/candidate";
import { JobModel } from "@/models/job";

const DEFAULT_LIMIT = 5;
const FILTERED_LIMIT = 20;
const MAX_LIMIT = 50;

export async function GET(request: Request) {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    const { searchParams } = new URL(request.url);

    const sortParam = searchParams.get("sort");
    const sort = sortParam === "match" ? "match" : "recent";
    const jobId = searchParams.get("jobId")?.trim() || "";
    const statusParam = searchParams.get("status")?.trim() || "";
    const q = searchParams.get("q")?.trim().toLowerCase() || "";

    const hasFilters = Boolean(jobId || statusParam || q);
    const requestedLimit = Number(searchParams.get("limit"));
    const limit = Number.isFinite(requestedLimit)
      ? Math.max(1, Math.min(MAX_LIMIT, Math.round(requestedLimit)))
      : hasFilters
        ? FILTERED_LIMIT
        : DEFAULT_LIMIT;

    const status =
      statusParam && CANDIDATE_STATUS.includes(statusParam as never)
        ? (statusParam as PipelineStage)
        : null;

    await connectToDatabase();
    const tenantId = String(tenant._id);

    const jobs = await JobModel.find({ tenantId }).select("_id title requirementTags");
    const jobsById = new Map(
      jobs.map((job) => [
        String(job._id),
        {
          title: job.title as string,
          requirementTags: (job.requirementTags ?? []) as string[],
        },
      ]),
    );

    const query: Record<string, unknown> = {
      tenantId,
      status: { $nin: ["hired", "rejected", "on_hold"] },
    };

    if (jobId) {
      if (!jobsById.has(jobId)) {
        return NextResponse.json({
          items: [],
          total: 0,
          sort,
          limit,
          hasFilters,
          stages: STAGE_KEYS.filter((key) => !isExcludedFromActivePipeline(key)),
          jobs: jobs.map((job) => ({ id: String(job._id), title: job.title })),
        });
      }
      query.jobId = jobId;
    }

    if (status) {
      if (isExcludedFromActivePipeline(status)) {
        return NextResponse.json({
          items: [],
          total: 0,
          sort,
          limit,
          hasFilters,
          stages: STAGE_KEYS.filter((key) => !isExcludedFromActivePipeline(key)),
          jobs: jobs.map((job) => ({ id: String(job._id), title: job.title })),
        });
      }
      query.status = status;
    }

    const candidates = await CandidateModel.find(query).sort({ createdAt: -1 }).limit(300);

    let items = candidates
      .map((candidate, index) => {
        const job = jobsById.get(String(candidate.jobId));
        if (!job) return null;

        const item = toDashboardFeedItem({
          id: String(candidate._id),
          name: candidate.name,
          jobId: String(candidate.jobId),
          jobTitle: job.title,
          status: candidate.status as PipelineStage,
          createdAt: candidate.createdAt,
          resumeUrl: candidate.resumeUrl ?? "",
          tags: candidate.tags ?? [],
          jobTags: job.requirementTags,
          matchScore: candidate.matchScore ?? null,
          rating: candidate.rating ?? 0,
          colorSalt: index,
        });

        return {
          ...item,
          email: String(candidate.email ?? "").toLowerCase(),
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    if (q) {
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.email.includes(q) ||
          item.jobTitle.toLowerCase().includes(q) ||
          item.tags.some((tag) => tag.toLowerCase().includes(q)),
      );
    }

    if (sort === "match") {
      items.sort((a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1));
    } else {
      items.sort((a, b) => b.createdAt - a.createdAt);
    }

    const total = items.length;
    const page = items.slice(0, limit).map(({ email: _email, ...item }) => item);

    return NextResponse.json({
      items: page,
      total,
      sort,
      limit,
      hasFilters,
      stages: STAGE_KEYS.filter((key) => !isExcludedFromActivePipeline(key)),
      jobs: jobs.map((job) => ({
        id: String(job._id),
        title: job.title,
      })),
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
