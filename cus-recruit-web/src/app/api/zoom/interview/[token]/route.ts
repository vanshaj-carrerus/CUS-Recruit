import { NextResponse } from "next/server";

import {
  formatInterviewScheduleMessage,
  getInterviewScheduleState,
} from "@/lib/interview-schedule";
import { generateZoomSdkSignature } from "@/lib/zoom";
import { connectToDatabase } from "@/lib/mongodb";
import { InterviewModel } from "@/models/interview";

interface RouteContext {
  params: Promise<{ token: string }>;
}

function isMeetingSdkConfigured() {
  const sdkKey = process.env.ZOOM_SDK_KEY?.trim();
  const sdkSecret = process.env.ZOOM_SDK_SECRET?.trim();
  const s2sClientId = process.env.ZOOM_CLIENT_ID?.trim();
  if (!sdkKey || !sdkSecret) return false;
  // Same value as S2S Client ID cannot sign Meeting SDK JWTs
  if (s2sClientId && sdkKey === s2sClientId) return false;
  return true;
}

/**
 * Public endpoint for candidates joining via /interview/[token].
 * Returns meeting credentials + a fresh attendee (role 0) SDK signature.
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const { token } = await context.params;
    if (!token?.trim()) {
      return NextResponse.json({ message: "Token is required." }, { status: 400 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      userName?: string;
      role?: 0 | 1;
    };

    await connectToDatabase();
    const interview = await InterviewModel.findOne({
      token: token.trim(),
      status: "scheduled",
    });

    if (!interview) {
      return NextResponse.json(
        { message: "Interview not found or no longer available." },
        { status: 404 },
      );
    }

    const schedule = getInterviewScheduleState({
      startTime: interview.startTime,
      durationMinutes: interview.durationMinutes,
    });

    if (schedule.status === "waiting") {
      return NextResponse.json(
        {
          message: formatInterviewScheduleMessage(schedule, interview.timezone),
          scheduleStatus: schedule.status,
          opensAt: schedule.opensAt?.toISOString() ?? null,
          startsAt: schedule.startsAt?.toISOString() ?? null,
        },
        { status: 403 },
      );
    }

    if (schedule.status === "ended") {
      return NextResponse.json(
        {
          message: formatInterviewScheduleMessage(schedule, interview.timezone),
          scheduleStatus: schedule.status,
        },
        { status: 403 },
      );
    }

    if (!isMeetingSdkConfigured()) {
      return NextResponse.json(
        {
          message:
            "In-browser join is not set up yet. Use “Open in Zoom instead”, or ask your admin to add Meeting SDK credentials.",
          zoomJoinUrl: interview.zoomJoinUrl,
        },
        { status: 503 },
      );
    }

    // Host joins from authenticated create flow; public lobby is always attendee.
    const role: 0 | 1 = body.role === 1 ? 1 : 0;
    const { signature, sdkKey } = await generateZoomSdkSignature(
      interview.meetingNumber,
      role,
    );

    return NextResponse.json({
      meetingNumber: interview.meetingNumber,
      password: interview.password,
      signature,
      sdkKey,
      role,
      topic: interview.topic,
      startTime: interview.startTime,
      durationMinutes: interview.durationMinutes,
      timezone: interview.timezone,
      userName: body.userName?.trim() || null,
      zoomJoinUrl: interview.zoomJoinUrl,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";
    return NextResponse.json({ message }, { status: 500 });
  }
}

/** Lightweight lobby metadata (no signature) for the pre-join screen. */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { token } = await context.params;
    if (!token?.trim()) {
      return NextResponse.json({ message: "Token is required." }, { status: 400 });
    }

    await connectToDatabase();
    const interview = await InterviewModel.findOne({
      token: token.trim(),
      status: "scheduled",
    }).select("topic startTime durationMinutes timezone status zoomJoinUrl");

    if (!interview) {
      return NextResponse.json(
        { message: "Interview not found or no longer available." },
        { status: 404 },
      );
    }

    const schedule = getInterviewScheduleState({
      startTime: interview.startTime,
      durationMinutes: interview.durationMinutes,
    });

    return NextResponse.json({
      topic: interview.topic,
      startTime: interview.startTime,
      durationMinutes: interview.durationMinutes,
      timezone: interview.timezone,
      status: interview.status,
      zoomJoinUrl: interview.zoomJoinUrl,
      sdkConfigured: isMeetingSdkConfigured(),
      scheduleStatus: schedule.status,
      opensAt: schedule.opensAt?.toISOString() ?? null,
      startsAt: schedule.startsAt?.toISOString() ?? null,
      endsAt: schedule.endsAt?.toISOString() ?? null,
      minutesUntilOpen: schedule.minutesUntilOpen,
      minutesUntilStart: schedule.minutesUntilStart,
      scheduleMessage: formatInterviewScheduleMessage(
        schedule,
        interview.timezone,
      ),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";
    return NextResponse.json({ message }, { status: 500 });
  }
}
