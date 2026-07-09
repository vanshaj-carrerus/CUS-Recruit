import { NextResponse } from "next/server";

import { mergeJobSettings } from "@/lib/job-settings";
import { connectToDatabase } from "@/lib/mongodb";
import { buildStageCounts, serializeJob } from "@/lib/serialize";
import { ensureDefaultTenant } from "@/lib/tenant";
import { CandidateModel } from "@/models/candidate";
import {
  EMPLOYMENT_TYPES,
  JOB_STATUS,
  JobModel,
  WORK_TYPES,
  type EmploymentType,
  type WorkType,
} from "@/models/job";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function loadJobWithCounts(id: string) {
  await connectToDatabase();
  const tenant = await ensureDefaultTenant();

  const job = await JobModel.findOne({
    _id: id,
    tenantId: String(tenant._id),
  });

  if (!job) return null;

  const candidates = await CandidateModel.find({
    jobId: String(job._id),
    tenantId: String(tenant._id),
  });

  return {
    ...serializeJob(job),
    tenantSlug: tenant.slug,
    stageCounts: buildStageCounts(candidates),
    candidates: candidates.map((c) => ({
      id: String(c._id),
      status: c.status,
      createdAt: c.createdAt,
    })),
  };
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const job = await loadJobWithCounts(id);

    if (!job) {
      return NextResponse.json({ message: "Job not found." }, { status: 404 });
    }

    return NextResponse.json({ job });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to load job.", error: message },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      salaryRange?: string;
      location?: string;
      team?: string;
      workType?: string;
      employmentType?: string;
      recruiter?: string;
      requirementTags?: string[];
      status?: "draft" | "published";
      pinned?: boolean;
      settings?: Record<string, unknown>;
    };

    await connectToDatabase();
    const tenant = await ensureDefaultTenant();

    const existing = await JobModel.findOne({
      _id: id,
      tenantId: String(tenant._id),
    });

    if (!existing) {
      return NextResponse.json({ message: "Job not found." }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};

    if (body.title !== undefined) {
      if (!body.title.trim()) {
        return NextResponse.json(
          { message: "Title cannot be empty." },
          { status: 400 },
        );
      }
      updates.title = body.title.trim();
    }

    if (body.description !== undefined) {
      if (!body.description.trim()) {
        return NextResponse.json(
          { message: "Description cannot be empty." },
          { status: 400 },
        );
      }
      updates.description = body.description.trim();
    }

    if (body.salaryRange !== undefined) {
      updates.salaryRange = body.salaryRange.trim();
    }
    if (body.location !== undefined) {
      updates.location = body.location.trim();
    }
    if (body.team !== undefined) {
      updates.team = body.team.trim();
    }
    if (body.recruiter !== undefined) {
      updates.recruiter = body.recruiter.trim();
    }
    if (body.requirementTags !== undefined) {
      updates.requirementTags = body.requirementTags;
    }

    if (body.workType !== undefined) {
      if (!WORK_TYPES.includes(body.workType as WorkType)) {
        return NextResponse.json(
          { message: "Invalid work type." },
          { status: 400 },
        );
      }
      updates.workType = body.workType;
    }

    if (body.employmentType !== undefined) {
      if (!EMPLOYMENT_TYPES.includes(body.employmentType as EmploymentType)) {
        return NextResponse.json(
          { message: "Invalid employment type." },
          { status: 400 },
        );
      }
      updates.employmentType = body.employmentType;
    }

    if (body.status !== undefined) {
      if (!JOB_STATUS.includes(body.status)) {
        return NextResponse.json(
          { message: "Invalid status." },
          { status: 400 },
        );
      }
      updates.status = body.status;
    }

    if (body.pinned !== undefined) {
      updates.pinned = body.pinned;
      updates.pinnedAt = body.pinned ? new Date() : null;
    }

    if (body.settings !== undefined) {
      updates.settings = mergeJobSettings({
        ...mergeJobSettings(existing.settings as Parameters<typeof mergeJobSettings>[0]),
        ...body.settings,
      });
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { message: "No valid fields to update." },
        { status: 400 },
      );
    }

    const job = await JobModel.findByIdAndUpdate(id, updates, { new: true });

    if (!job) {
      return NextResponse.json({ message: "Job not found." }, { status: 404 });
    }

    const candidates = await CandidateModel.find({
      jobId: String(job._id),
      tenantId: String(tenant._id),
    });

    return NextResponse.json({
      message: "Job updated successfully.",
      job: {
        ...serializeJob(job),
        tenantSlug: tenant.slug,
        stageCounts: buildStageCounts(candidates),
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to update job.", error: message },
      { status: 500 },
    );
  }
}
