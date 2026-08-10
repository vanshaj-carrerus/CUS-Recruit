import { NextResponse } from "next/server";

import {
  formatInterviewScheduleMessage,
  getInterviewScheduleState,
} from "@/lib/interview-schedule";
import { connectToDatabase } from "@/lib/mongodb";
import { InterviewModel } from "@/models/interview";

interface RouteContext {
  params: Promise<{ token: string }>;
}

/**
 * Lobby metadata for /interview/[token].
 * Candidates open `zoomJoinUrl` in Zoom (no in-browser Meeting SDK).
 */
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
    }).select(
      "topic startTime durationMinutes timezone status zoomJoinUrl password",
    );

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
      password: interview.password || null,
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
