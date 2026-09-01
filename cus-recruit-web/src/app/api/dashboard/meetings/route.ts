import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { InterviewModel } from "@/models/interview";

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 50;
const PAST_DAYS = 30;

function mapMeeting(item: {
  _id: { toString(): string };
  token: string;
  topic: string;
  meetingNumber: string;
  startTime?: Date | null;
  durationMinutes: number;
  timezone: string;
  status: string;
  candidateId?: string | null;
  jobId?: string | null;
  createdAt: Date;
}) {
  return {
    id: String(item._id),
    token: item.token,
    topic: item.topic,
    meetingNumber: item.meetingNumber,
    startTime: item.startTime,
    durationMinutes: item.durationMinutes,
    timezone: item.timezone,
    status: item.status,
    candidateId: item.candidateId,
    jobId: item.jobId,
    candidateJoinPath: `/interview/${item.token}`,
    createdAt: item.createdAt,
  };
}

export async function GET(request: Request) {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    const { searchParams } = new URL(request.url);

    const range = searchParams.get("range") === "past" ? "past" : "upcoming";
    const requestedLimit = Number(searchParams.get("limit"));
    const defaultLimit = range === "past" ? 50 : DEFAULT_LIMIT;
    const limit = Number.isFinite(requestedLimit)
      ? Math.max(1, Math.min(MAX_LIMIT, Math.round(requestedLimit)))
      : defaultLimit;

    await connectToDatabase();
    const tenantId = String(tenant._id);
    const now = Date.now();

    // Upcoming still includes the last hour (lobby grace). Past stops before that window.
    const windowStart = new Date(now - 60 * 60 * 1000);

    if (range === "past") {
      const pastStart = new Date(now - PAST_DAYS * 24 * 60 * 60 * 1000);

      const interviews = await InterviewModel.find({
        tenantId,
        status: { $in: ["scheduled", "completed", "cancelled"] },
        startTime: { $gte: pastStart, $lt: windowStart },
      })
        .sort({ startTime: -1 })
        .limit(limit);

      return NextResponse.json({
        meetings: interviews.map(mapMeeting),
        range: "past",
        pastDays: PAST_DAYS,
        limit,
      });
    }

    const interviews = await InterviewModel.find({
      tenantId,
      status: "scheduled",
      startTime: { $gte: windowStart },
    })
      .sort({ startTime: 1 })
      .limit(limit);

    const meetings = interviews.map(mapMeeting);

    const next48 = now + 48 * 60 * 60 * 1000;
    const interviewsNext48h = meetings.filter((item) => {
      if (!item.startTime) return false;
      const t = new Date(item.startTime).getTime();
      return t >= now - 60_000 && t <= next48;
    }).length;

    return NextResponse.json({
      meetings,
      interviewsNext48h,
      range: "upcoming",
      limit,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
