import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { CandidateModel } from "@/models/candidate";

/** Lightweight poll endpoint so dashboards detect extension/web DB changes fast. */
export async function GET() {
  try {
    const { tenant } = await requireUserPermission("applications.manage");
    await connectToDatabase();

    const tenantId = String(tenant._id);
    const [count, latest] = await Promise.all([
      CandidateModel.countDocuments({ tenantId }),
      CandidateModel.findOne({ tenantId })
        .sort({ updatedAt: -1, createdAt: -1 })
        .select({ updatedAt: 1, createdAt: 1 })
        .lean(),
    ]);

    const stamp = latest
      ? new Date(
          (latest as { updatedAt?: Date; createdAt?: Date }).updatedAt ??
            (latest as { createdAt?: Date }).createdAt ??
            0,
        ).getTime()
      : 0;

    return NextResponse.json({
      revision: `${count}:${stamp}`,
      count,
      updatedAt: stamp || null,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
