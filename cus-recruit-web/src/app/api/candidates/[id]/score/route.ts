import { NextResponse } from "next/server";

import { scoreAndPersistCandidate } from "@/lib/ai";
import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeCandidate } from "@/lib/serialize";
import { CandidateModel } from "@/models/candidate";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    const { id } = await context.params;

    await connectToDatabase();

    const existing = await CandidateModel.findOne({
      _id: id,
      tenantId: String(tenant._id),
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Application not found." },
        { status: 404 },
      );
    }

    const result = await scoreAndPersistCandidate(String(existing._id));

    if (!result) {
      return NextResponse.json(
        { message: "Could not score this application. The linked job may be missing." },
        { status: 404 },
      );
    }

    const candidate = await CandidateModel.findById(existing._id);

    return NextResponse.json({
      message: "Match score updated.",
      matchScore: result.matchScore,
      matchScoreReason: result.matchScoreReason,
      source: result.source,
      candidate: candidate ? serializeCandidate(candidate) : null,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
