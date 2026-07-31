import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { InterviewModel } from "@/models/interview";

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 50;

export async function GET(request: Request) {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    const { searchParams } = new URL(request.url);

    const requestedLimit = Number(searchParams.get("limit"));
    const limit = Number.isFinite(requestedLimit)
      ? Math.max(1, Math.min(MAX_LIMIT, Math.round(requestedLimit)))
      : DEFAULT_LIMIT;

    await connectToDatabase();
    const tenantId = String(tenant._id);
    const now = Date.now();
    const windowStart = new Date(now - 60 * 60 * 1000);

    const interviews = await InterviewModel.find({
      tenantId,
      status: "scheduled",
      startTime: { $gte: windowStart },
    })
      .sort({ startTime: 1 })
      .limit(limit);

    const meetings = interviews.map((item) => ({
      id: String(item._id),
      token: item.token,
      topic: item.topic,
      meetingNumber: item.meetingNumber,
      startTime: item.startTime,
      durationMinutes: item.durationMinutes,
      timezone: item.timezone,
      candidateId: item.candidateId,
      jobId: item.jobId,
      candidateJoinPath: `/interview/${item.token}`,
      createdAt: item.createdAt,
    }));

    const next48 = now + 48 * 60 * 60 * 1000;
    const interviewsNext48h = meetings.filter((item) => {
      if (!item.startTime) return false;
      const t = new Date(item.startTime).getTime();
      return t >= now - 60_000 && t <= next48;
    }).length;

    return NextResponse.json({
      meetings,
      interviewsNext48h,
      limit,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
