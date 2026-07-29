import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { updateZoomMeeting } from "@/lib/zoom";
import { connectToDatabase } from "@/lib/mongodb";
import { InterviewModel } from "@/models/interview";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as {
      topic?: string;
      startTime?: string;
      durationMinutes?: number;
      timezone?: string;
      agenda?: string;
      candidateId?: string | null;
      jobId?: string | null;
    };

    await connectToDatabase();
    const tenantId = String(tenant._id);

    const interview = await InterviewModel.findOne({ _id: id, tenantId });

    if (!interview) {
      return NextResponse.json({ message: "Interview not found." }, { status: 404 });
    }

    if (interview.status !== "scheduled") {
      return NextResponse.json(
        { message: "Only scheduled interviews can be edited." },
        { status: 400 },
      );
    }

    let nextStartTime: Date | undefined;
    if (body.startTime !== undefined) {
      const parsed = new Date(body.startTime);
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json(
          { message: "Invalid startTime. Use an ISO 8601 datetime." },
          { status: 400 },
        );
      }
      if (parsed.getTime() < Date.now() - 60_000) {
        return NextResponse.json(
          { message: "Interview start time must be in the future." },
          { status: 400 },
        );
      }
      nextStartTime = parsed;
    }

    if (body.topic !== undefined && !body.topic.trim()) {
      return NextResponse.json(
        { message: "Meeting title cannot be empty." },
        { status: 400 },
      );
    }

    const nextTopic = body.topic?.trim();
    const nextDurationMinutes =
      typeof body.durationMinutes === "number" && body.durationMinutes > 0
        ? Math.min(Math.round(body.durationMinutes), 480)
        : undefined;
    const nextTimezone = body.timezone?.trim() || undefined;

    await updateZoomMeeting(interview.zoomMeetingId, {
      topic: nextTopic,
      startTime: nextStartTime?.toISOString(),
      durationMinutes: nextDurationMinutes,
      timezone: nextTimezone,
      agenda: body.agenda,
    });

    if (nextTopic !== undefined) interview.topic = nextTopic;
    if (nextStartTime !== undefined) interview.startTime = nextStartTime;
    if (nextDurationMinutes !== undefined) interview.durationMinutes = nextDurationMinutes;
    if (nextTimezone !== undefined) interview.timezone = nextTimezone;
    if (body.candidateId !== undefined) {
      interview.candidateId = body.candidateId?.trim() || null;
    }
    if (body.jobId !== undefined) {
      interview.jobId = body.jobId?.trim() || null;
    }

    await interview.save();

    return NextResponse.json({
      interview: {
        id: String(interview._id),
        token: interview.token,
        topic: interview.topic,
        meetingNumber: interview.meetingNumber,
        startTime: interview.startTime,
        durationMinutes: interview.durationMinutes,
        timezone: interview.timezone,
        candidateId: interview.candidateId,
        jobId: interview.jobId,
        candidateJoinPath: `/interview/${interview.token}`,
      },
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
