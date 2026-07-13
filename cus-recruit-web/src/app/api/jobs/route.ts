import { NextResponse } from "next/server";

import { handleAuthError, requireAnyPermission, requireUserPermission } from "@/lib/authz";
import { mergeJobSettings, type JobSettings } from "@/lib/job-settings";
import { createUniqueJobSlug } from "@/lib/slug";
import {
  buildStageCounts,
  serializeJob,
  serializeTenant,
} from "@/lib/serialize";
import { connectToDatabase } from "@/lib/mongodb";
import { CandidateModel } from "@/models/candidate";
import { JobModel, type EmploymentType, type WorkType } from "@/models/job";

export async function GET() {
  try {
    const { tenant } = await requireAnyPermission(
      "jobs.manage",
      "applications.manage",
    );
    await connectToDatabase();

    const jobs = await JobModel.find({ tenantId: String(tenant._id) }).sort({
      pinned: -1,
      pinnedAt: -1,
      createdAt: -1,
    });

    const candidates = await CandidateModel.find({
      tenantId: String(tenant._id),
    });

    const candidatesByJob = new Map<string, typeof candidates>();
    for (const candidate of candidates) {
      const list = candidatesByJob.get(candidate.jobId) ?? [];
      list.push(candidate);
      candidatesByJob.set(candidate.jobId, list);
    }

    const payload = jobs.map((job) => {
      const jobCandidates = candidatesByJob.get(String(job._id)) ?? [];

      return {
        ...serializeJob(job),
        tenantSlug: tenant.slug,
        stageCounts: buildStageCounts(jobCandidates),
      };
    });

    return NextResponse.json({
      tenant: serializeTenant(tenant),
      jobs: payload,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const { tenant } = await requireUserPermission("jobs.manage");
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
      settings?: Partial<JobSettings> | null;
    };

    if (!body.title?.trim() || !body.description?.trim()) {
      return NextResponse.json(
        { message: "Title and description are required." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const tenantId = String(tenant._id);
    const slug = await createUniqueJobSlug(body.title, async (candidate) => {
      const existing = await JobModel.findOne({ tenantId, slug: candidate });
      return Boolean(existing);
    });

    const job = await JobModel.create({
      tenantId,
      slug,
      title: body.title.trim(),
      description: body.description.trim(),
      salaryRange: body.salaryRange?.trim() ?? "",
      location: body.location?.trim() ?? "",
      team: body.team?.trim() ?? "",
      workType: (body.workType ?? "hybrid") as WorkType,
      employmentType: (body.employmentType ?? "full-time") as EmploymentType,
      recruiter: body.recruiter?.trim() ?? "",
      requirementTags: body.requirementTags ?? [],
      status: body.status ?? "draft",
      settings: mergeJobSettings(body.settings),
    });

    return NextResponse.json(
      {
        message: "Job created successfully.",
        job: {
          ...serializeJob(job),
          tenantSlug: tenant.slug,
          stageCounts: buildStageCounts([]),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
