import { NextResponse } from "next/server";

import { handleAuthError, requireAnyPermission } from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { UserModel } from "@/models/user";

/** Lean company directory for assigning a hiring team on a job. */
export async function GET() {
  try {
    const { tenant } = await requireAnyPermission(
      "jobs.manage",
      "team.manage",
    );
    await connectToDatabase();

    const members = await UserModel.find({
      tenantId: String(tenant._id),
      role: { $in: ["tenant_admin", "employee"] },
      status: { $in: ["active", "invited"] },
    })
      .select("name email role status")
      .sort({ name: 1 });

    return NextResponse.json({
      members: members.map((member) => ({
        id: String(member._id),
        name: member.name,
        email: member.email,
        role: member.role,
        status: member.status,
      })),
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
