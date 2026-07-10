import { NextResponse } from "next/server";

import { ensurePlatformAdmin } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeTenant } from "@/lib/serialize";
import { getSession } from "@/lib/session";
import { InviteModel } from "@/models/invite";
import { TenantModel } from "@/models/tenant";
import { UserModel } from "@/models/user";

export async function GET() {
  try {
    await ensurePlatformAdmin();
    const session = await getSession();

    if (!session || session.role !== "platform_admin") {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    await connectToDatabase();

    const tenants = await TenantModel.find().sort({ createdAt: -1 });
    const tenantIds = tenants.map((tenant) => String(tenant._id));

    const admins = await UserModel.find({
      tenantId: { $in: tenantIds },
      role: "tenant_admin",
    });

    const pendingInvites = await InviteModel.find({
      tenantId: { $in: tenantIds },
      acceptedAt: null,
      expiresAt: { $gt: new Date() },
    });

    const adminByTenant = new Map(
      admins.map((admin) => [admin.tenantId, admin]),
    );
    const inviteByTenant = new Map(
      pendingInvites.map((invite) => [invite.tenantId, invite]),
    );

    const companies = tenants.map((tenant) => {
      const tenantId = String(tenant._id);
      const admin = adminByTenant.get(tenantId);
      const invite = inviteByTenant.get(tenantId);

      return {
        ...serializeTenant(tenant),
        adminEmail: admin?.email ?? invite?.email ?? null,
        adminName: admin?.name ?? invite?.name ?? null,
        adminStatus: admin?.status ?? null,
        invitePending: Boolean(invite),
      };
    });

    const stats = {
      totalCompanies: tenants.length,
      activeCompanies: tenants.filter((tenant) => tenant.status !== "deactivated")
        .length,
      deactivatedCompanies: tenants.filter(
        (tenant) => tenant.status === "deactivated",
      ).length,
      pendingInvites: pendingInvites.length,
    };

    return NextResponse.json({ companies, stats });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to load companies.", error: message },
      { status: 500 },
    );
  }
}
