import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { InterviewModel } from "@/models/interview";

interface RouteContext {
  params: Promise<{ token: string }>;
}

/**
 * Authenticated lookup so the interview lobby page can offer an "Edit meeting"
 * action to the company admin/employee who owns the interview, without
 * exposing the internal interview id on the public lobby response.
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    const { token } = await context.params;

    await connectToDatabase();
    const interview = await InterviewModel.findOne({
      token: token.trim(),
      tenantId: String(tenant._id),
    });

    if (!interview) {
      return NextResponse.json({ message: "Interview not found." }, { status: 404 });
    }

    return NextResponse.json({
      interview: {
        id: String(interview._id),
        token: interview.token,
        topic: interview.topic,
        startTime: interview.startTime,
        durationMinutes: interview.durationMinutes,
        timezone: interview.timezone,
        candidateId: interview.candidateId,
        jobId: interview.jobId,
        status: interview.status,
        candidateJoinPath: `/interview/${interview.token}`,
      },
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
