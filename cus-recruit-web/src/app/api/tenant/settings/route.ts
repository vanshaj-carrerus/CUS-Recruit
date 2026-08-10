import { NextResponse } from "next/server";

import {
  AuthError,
  handleAuthError,
  requireTenantAdmin,
  requireTenantContext,
} from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { getR2KeyFromPublicUrl, isTenantOwnedR2Url } from "@/lib/r2";
import { serializeTenant } from "@/lib/serialize";
import {
  DEFAULT_TENANT_THEME_COLOR,
  normalizeHexColor,
  resolveTenantThemeColor,
} from "@/lib/tenant-theme";
import { TenantModel } from "@/models/tenant";

function isTrustedLogoUrl(url: string, tenantId: string) {
  if (isTenantOwnedR2Url(url, tenantId)) return true;
  const key = getR2KeyFromPublicUrl(url);
  // Legacy logos uploaded before tenant namespacing.
  return Boolean(key && key.startsWith("tenant-logos/"));
}

export async function GET() {
  try {
    const { tenant } = await requireTenantContext();

    return NextResponse.json({
      themeColor: tenant.themeColor ?? null,
      resolvedThemeColor: resolveTenantThemeColor(tenant.themeColor),
      defaultThemeColor: DEFAULT_TENANT_THEME_COLOR,
      logoUrl: tenant.logoUrl ?? null,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}

export async function PATCH(request: Request) {
  try {
    const { tenant } = await requireTenantAdmin();
    const body = (await request.json()) as {
      themeColor?: string | null;
      logoUrl?: string | null;
    };

    if (!("themeColor" in body) && !("logoUrl" in body)) {
      throw new AuthError("No settings fields provided.", 400);
    }

    const update: Record<string, string | null> = {};

    if ("themeColor" in body) {
      let nextThemeColor: string | null = null;

      if (typeof body.themeColor === "string" && body.themeColor !== "") {
        const normalized = normalizeHexColor(body.themeColor);
        if (!normalized) {
          throw new AuthError(
            "Enter a valid hex color (for example, #9333ea).",
            400,
          );
        }
        nextThemeColor = normalized;
      }

      update.themeColor = nextThemeColor;
    }

    if ("logoUrl" in body) {
      if (body.logoUrl === null || body.logoUrl === "") {
        update.logoUrl = null;
      } else if (
        typeof body.logoUrl === "string" &&
        isTrustedLogoUrl(body.logoUrl, String(tenant._id))
      ) {
        update.logoUrl = body.logoUrl.trim();
      } else {
        throw new AuthError("Invalid logo URL.", 400);
      }
    }

    await connectToDatabase();
    const updatedTenant = await TenantModel.findByIdAndUpdate(
      tenant._id,
      { $set: update },
      { new: true },
    );

    if (!updatedTenant) {
      throw new AuthError("Company not found.", 404);
    }

    return NextResponse.json({
      tenant: serializeTenant(updatedTenant),
      themeColor: updatedTenant.themeColor ?? null,
      resolvedThemeColor: resolveTenantThemeColor(updatedTenant.themeColor),
      logoUrl: updatedTenant.logoUrl ?? null,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
