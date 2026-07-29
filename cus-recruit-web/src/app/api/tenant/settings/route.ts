import { NextResponse } from "next/server";

import {
  AuthError,
  handleAuthError,
  requireTenantAdmin,
  requireTenantContext,
} from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeTenant } from "@/lib/serialize";
import {
  DEFAULT_TENANT_THEME_COLOR,
  normalizeHexColor,
  resolveTenantThemeColor,
} from "@/lib/tenant-theme";
import { TenantModel } from "@/models/tenant";

export async function GET() {
  try {
    const { tenant } = await requireTenantContext();

    return NextResponse.json({
      themeColor: tenant.themeColor ?? null,
      resolvedThemeColor: resolveTenantThemeColor(tenant.themeColor),
      defaultThemeColor: DEFAULT_TENANT_THEME_COLOR,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}

export async function PATCH(request: Request) {
  try {
    const { tenant } = await requireTenantAdmin();
    const body = (await request.json()) as { themeColor?: string | null };

    if (!("themeColor" in body)) {
      throw new AuthError("themeColor is required.", 400);
    }

    let nextThemeColor: string | null = null;

    if (typeof body.themeColor === "string" && body.themeColor !== "") {
      const normalized = normalizeHexColor(body.themeColor);
      if (!normalized) {
        throw new AuthError("Enter a valid hex color (for example, #9333ea).", 400);
      }
      nextThemeColor = normalized;
    }

    await connectToDatabase();
    const updatedTenant = await TenantModel.findByIdAndUpdate(
      tenant._id,
      { $set: { themeColor: nextThemeColor } },
      { new: true },
    );

    if (!updatedTenant) {
      throw new AuthError("Company not found.", 404);
    }

    return NextResponse.json({
      tenant: serializeTenant(updatedTenant),
      themeColor: updatedTenant.themeColor ?? null,
      resolvedThemeColor: resolveTenantThemeColor(updatedTenant.themeColor),
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
