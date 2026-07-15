import { NextResponse } from "next/server";

import { generateZoomSdkSignature } from "@/lib/zoom";
import { connectToDatabase } from "@/lib/mongodb";
import { InterviewModel } from "@/models/interview";

interface RouteContext {
  params: Promise<{ token: string }>;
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
    }).select("topic startTime durationMinutes timezone status");

    if (!interview) {
      return NextResponse.json(
        { message: "Interview not found or no longer available." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      topic: interview.topic,
      startTime: interview.startTime,
      durationMinutes: interview.durationMinutes,
      timezone: interview.timezone,
      status: interview.status,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";
    return NextResponse.json({ message }, { status: 500 });
  }
}
