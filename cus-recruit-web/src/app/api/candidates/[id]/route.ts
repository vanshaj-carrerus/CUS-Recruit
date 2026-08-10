import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeCandidate, serializeJob } from "@/lib/serialize";
import { deleteUploadedFile } from "@/lib/uploads";
import { CANDIDATE_STATUS, CandidateModel } from "@/models/candidate";
import { InterviewModel } from "@/models/interview";
import { JobModel } from "@/models/job";

interface RouteContext {
  params: Promise<{ id: string }>;
}

type CommentInput = {
  id?: string;
  author?: string;
  body?: string;
  createdAt?: string;
};

type CandidatePatchBody = {
  status?: string;
  jobId?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  phoneCountryCode?: string;
  linkedinUrl?: string;
  preferredLocations?: string[];
  expectedSalary?: number | null;
  salaryCurrency?: string;
  salaryPeriod?: string;
  notes?: string;
  resumeUrl?: string;
  department?: string;
  role?: string;
  tags?: string[];
  rating?: number;
  comments?: CommentInput[];
  nurtured?: boolean;
  meetingAt?: string;
};

function normalizeComments(comments: CommentInput[]) {
  return comments
    .filter((c) => c && String(c.body ?? "").trim())
    .map((c) => ({
      id: String(c.id || crypto.randomUUID()),
      author: String(c.author ?? "You").trim() || "You",
      body: String(c.body ?? "").trim(),
      createdAt: String(c.createdAt || new Date().toISOString()),
    }));
}

function buildUpdate(
  body: CandidatePatchBody,
): { update: Record<string, unknown> } | { error: string } {
  const update: Record<string, unknown> = {};

  if (body.status !== undefined) {
    if (!CANDIDATE_STATUS.includes(body.status as never)) {
      return { error: "A valid pipeline status is required." };
    }
    update.status = body.status;
  }

  if (typeof body.jobId === "string" && body.jobId.trim()) {
    update.jobId = body.jobId.trim();
  }

  if (typeof body.firstName === "string") update.firstName = body.firstName.trim();
  if (typeof body.lastName === "string") update.lastName = body.lastName.trim();

  if (typeof body.name === "string" && body.name.trim()) {
    update.name = body.name.trim();
  } else if (
    typeof body.firstName === "string" ||
    typeof body.lastName === "string"
  ) {
    const first =
      typeof body.firstName === "string" ? body.firstName.trim() : "";
    const last = typeof body.lastName === "string" ? body.lastName.trim() : "";
    const combined = `${first} ${last}`.trim();
    if (combined) update.name = combined;
  }

  if (typeof body.email === "string") {
    update.email = body.email.trim().toLowerCase();
  }
  if (typeof body.phone === "string") update.phone = body.phone.trim();
  if (typeof body.phoneCountryCode === "string") {
    update.phoneCountryCode = body.phoneCountryCode.trim();
  }
  if (typeof body.linkedinUrl === "string") {
    update.linkedinUrl = body.linkedinUrl.trim();
  }
  if (Array.isArray(body.preferredLocations)) {
    update.preferredLocations = body.preferredLocations
      .map((loc) => String(loc).trim())
      .filter(Boolean);
  }
  if (body.expectedSalary === null) {
    update.expectedSalary = null;
  } else if (typeof body.expectedSalary === "number") {
    update.expectedSalary = body.expectedSalary;
  }
  if (typeof body.salaryCurrency === "string") {
    update.salaryCurrency = body.salaryCurrency.trim();
  }
  if (typeof body.salaryPeriod === "string") {
    const period = body.salaryPeriod.trim().toLowerCase();
    update.salaryPeriod = period === "monthly" ? "monthly" : "yearly";
  }
  if (typeof body.notes === "string") update.notes = body.notes.trim();
  if (typeof body.resumeUrl === "string") {
    update.resumeUrl = body.resumeUrl.trim();
  }
  if (typeof body.department === "string") {
    update.department = body.department.trim();
  }
  if (typeof body.role === "string") update.role = body.role.trim();
  if (Array.isArray(body.tags)) {
    update.tags = body.tags.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof body.rating === "number") {
    update.rating = Math.max(0, Math.min(5, Math.round(body.rating)));
  }
  if (Array.isArray(body.comments)) {
    update.comments = normalizeComments(body.comments);
  }
  if (typeof body.nurtured === "boolean") update.nurtured = body.nurtured;
  if (typeof body.meetingAt === "string") {
    update.meetingAt = body.meetingAt.trim();
  }

  return { update };
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    const { id } = await context.params;

    await connectToDatabase();

    const candidate = await CandidateModel.findOne({
      _id: id,
      tenantId: String(tenant._id),
    });

    if (!candidate) {
      return NextResponse.json(
        { message: "Candidate not found." },
        { status: 404 },
      );
    }

    const job = await JobModel.findOne({
      _id: candidate.jobId,
      tenantId: String(tenant._id),
    });

    return NextResponse.json({
      candidate: serializeCandidate(candidate),
      job: job ? serializeJob(job) : null,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    const { id } = await context.params;
    const body = (await request.json()) as CandidatePatchBody;

    const built = buildUpdate(body);

    if ("error" in built) {
      return NextResponse.json({ message: built.error }, { status: 400 });
    }

    if (Object.keys(built.update).length === 0) {
      return NextResponse.json(
        { message: "No valid fields to update." },
        { status: 400 },
      );
    }

    await connectToDatabase();
    const tenantId = String(tenant._id);

    const existing = await CandidateModel.findOne({ _id: id, tenantId });
    if (!existing) {
      return NextResponse.json(
        { message: "Candidate not found." },
        { status: 404 },
      );
    }

    const nextJobId = String(built.update.jobId ?? existing.jobId);
    const nextEmail = String(built.update.email ?? existing.email)
      .trim()
      .toLowerCase();

    if (built.update.jobId) {
      const job = await JobModel.findOne({ _id: nextJobId, tenantId });
      if (!job) {
        return NextResponse.json({ message: "Job not found." }, { status: 404 });
      }
    }

    const duplicate = await CandidateModel.findOne({
      _id: { $ne: id },
      tenantId,
      jobId: nextJobId,
      email: nextEmail,
    });

    if (duplicate) {
      return NextResponse.json(
        { message: "A candidate with this email is already on this job." },
        { status: 409 },
      );
    }

    const candidate = await CandidateModel.findOneAndUpdate(
      { _id: id, tenantId },
      built.update,
      { new: true },
    );

    if (!candidate) {
      return NextResponse.json(
        { message: "Candidate not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: "Candidate updated successfully.",
      candidate: serializeCandidate(candidate),
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    const { id } = await context.params;

    await connectToDatabase();
    const tenantId = String(tenant._id);

    const candidate = await CandidateModel.findOne({ _id: id, tenantId });

    if (!candidate) {
      return NextResponse.json(
        { message: "Application not found." },
        { status: 404 },
      );
    }

    const fileUrls = [
      candidate.resumeUrl,
      candidate.videoUrl,
      ...(candidate.additionalFileUrls ?? []),
    ].filter((url): url is string => Boolean(url && String(url).trim()));

    await Promise.all(fileUrls.map((url) => deleteUploadedFile(String(url))));

    await InterviewModel.deleteMany({
      tenantId,
      candidateId: String(candidate._id),
    });

    await CandidateModel.deleteOne({ _id: candidate._id, tenantId });

    return NextResponse.json({
      message: "Application deleted successfully.",
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
