import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeCandidate, serializeJob } from "@/lib/serialize";
import { CANDIDATE_STATUS, CandidateModel } from "@/models/candidate";
import { JobModel } from "@/models/job";

interface RouteContext {
  params: Promise<{ id: string }>;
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
    const body = (await request.json()) as { status?: string };

    if (!body.status || !CANDIDATE_STATUS.includes(body.status as never)) {
      return NextResponse.json(
        { message: "A valid pipeline status is required." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const candidate = await CandidateModel.findOneAndUpdate(
      { _id: id, tenantId: String(tenant._id) },
      { status: body.status },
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
