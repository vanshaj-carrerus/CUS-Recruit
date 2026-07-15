import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { InterviewModel } from "@/models/interview";

export async function GET() {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    await connectToDatabase();

    const interviews = await InterviewModel.find({
      tenantId: String(tenant._id),
      status: "scheduled",
      startTime: { $gte: new Date(Date.now() - 60 * 60 * 1000) },
    })
      .sort({ startTime: 1 })
      .limit(20);

    return NextResponse.json({
      interviews: interviews.map((item) => ({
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
      })),
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
