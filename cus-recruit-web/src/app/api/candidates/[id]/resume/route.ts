import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeCandidate } from "@/lib/serialize";
import { saveResumeFile } from "@/lib/uploads";
import { CandidateModel } from "@/models/candidate";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    const { id } = await context.params;

    const form = await request.formData();
    const file = form.get("resume");

    if (!(file instanceof File) || !file.name) {
      return NextResponse.json(
        { message: "Resume file is required." },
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

    const resumeUrl = await saveResumeFile(file);
    const candidate = await CandidateModel.findOneAndUpdate(
      { _id: id, tenantId },
      { resumeUrl },
      { new: true },
    );

    return NextResponse.json({
      message: "Resume uploaded successfully.",
      candidate: serializeCandidate(candidate!),
      resumeUrl,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("too large")) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
