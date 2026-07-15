import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import {
  createZoomMeeting,
  generateZoomSdkSignature,
  getZoomSdkCredentials,
} from "@/lib/zoom";
import { connectToDatabase } from "@/lib/mongodb";
import {
  InterviewModel,
  createInterviewToken,
} from "@/models/interview";

export async function POST(request: Request) {
  try {
    const { user, tenant } = await requireUserPermission("applications.manage");
    const body = (await request.json().catch(() => ({}))) as {
      topic?: string;
      startTime?: string;
      durationMinutes?: number;
      timezone?: string;
      agenda?: string;
      candidateId?: string;
      jobId?: string;
      role?: 0 | 1;
    };

    const topic =
      body.topic?.trim() ||
      `Interview — ${tenant.name}`;

    if (body.startTime) {
      const parsed = new Date(body.startTime);
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json(
          { message: "Invalid startTime. Use an ISO 8601 datetime." },
          { status: 400 },
        );
      }
    }

    const durationMinutes =
      typeof body.durationMinutes === "number" && body.durationMinutes > 0
        ? Math.min(Math.round(body.durationMinutes), 480)
        : 60;

    const meeting = await createZoomMeeting({
      topic,
      startTime: body.startTime,
      durationMinutes,
      timezone: body.timezone,
      agenda: body.agenda,
    });

    // Candidates join as attendees (role 0). Hosts use role 1.
    const role: 0 | 1 = body.role === 1 ? 1 : 0;
    const { signature, sdkKey } = await generateZoomSdkSignature(
      meeting.meetingNumber,
      role,
    );

    // Verify SDK credentials are present (also exposes sdkKey consistently)
    getZoomSdkCredentials();

    await connectToDatabase();
    const token = createInterviewToken();

    const interview = await InterviewModel.create({
      token,
      tenantId: String(tenant._id),
      createdByUserId: String(user._id),
      candidateId: body.candidateId?.trim() || null,
      jobId: body.jobId?.trim() || null,
      topic: meeting.topic,
      meetingNumber: meeting.meetingNumber,
      password: meeting.password,
      zoomMeetingId: meeting.id,
      zoomJoinUrl: meeting.joinUrl,
      zoomStartUrl: meeting.startUrl,
      startTime: meeting.startTime ? new Date(meeting.startTime) : null,
      durationMinutes: meeting.duration,
      timezone: meeting.timezone,
      status: "scheduled",
    });

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "";

    return NextResponse.json({
      interviewId: String(interview._id),
      token: interview.token,
      candidateJoinPath: `/interview/${interview.token}`,
      candidateJoinUrl: appUrl
        ? `${appUrl}/interview/${interview.token}`
        : `/interview/${interview.token}`,
      meetingNumber: meeting.meetingNumber,
      password: meeting.password,
      signature,
      sdkKey,
      role,
      topic: meeting.topic,
      startTime: meeting.startTime,
      durationMinutes: meeting.duration,
      timezone: meeting.timezone,
      zoomJoinUrl: meeting.joinUrl,
      zoomStartUrl: meeting.startUrl,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
