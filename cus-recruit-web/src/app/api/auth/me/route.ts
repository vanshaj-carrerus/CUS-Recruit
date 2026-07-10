import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import { serializeUser, serializeTenant } from "@/lib/serialize";
import { destroySession, getSession } from "@/lib/session";
import { getTenantById, isTenantActive } from "@/lib/tenant";
import { UserModel } from "@/models/user";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null, tenant: null });
    }

    await connectToDatabase();
    const user = await UserModel.findById(session.userId);

    if (!user) {
      return NextResponse.json({ user: null, tenant: null });
    }

    const tenant = user.tenantId
      ? await getTenantById(user.tenantId, { includeDeactivated: true })
      : null;

    if (tenant && !isTenantActive(tenant)) {
      await destroySession();
      return NextResponse.json({
        user: null,
        tenant: null,
        deactivated: true,
      });
    }

    return NextResponse.json({
      user: serializeUser(user),
      tenant: tenant ? serializeTenant(tenant) : null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to load session.", error: message },
      { status: 500 },
    );
  }
}
