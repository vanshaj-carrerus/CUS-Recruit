import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import { serializeCandidate } from "@/lib/serialize";
import { CANDIDATE_STATUS } from "@/models/candidate";
import { CandidateModel } from "@/models/candidate";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: string };

    if (!body.status || !CANDIDATE_STATUS.includes(body.status as never)) {
      return NextResponse.json(
        { message: "A valid pipeline status is required." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const candidate = await CandidateModel.findByIdAndUpdate(
      id,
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
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to update candidate.", error: message },
      { status: 500 },
    );
  }
}
