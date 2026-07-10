import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import { isTenantActive } from "@/lib/tenant";
import { InviteModel } from "@/models/invite";
import { TenantModel } from "@/models/tenant";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { message: "Invite token is required." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const invite = await InviteModel.findOne({ token });

    if (!invite) {
      return NextResponse.json(
        { message: "This invitation is invalid." },
        { status: 404 },
      );
    }

    if (invite.acceptedAt) {
      return NextResponse.json(
        { message: "This invitation has already been accepted." },
        { status: 410 },
      );
    }

    if (invite.expiresAt < new Date()) {
      return NextResponse.json(
        { message: "This invitation has expired." },
        { status: 410 },
      );
    }

    const tenant = await TenantModel.findById(invite.tenantId);
    if (!tenant) {
      return NextResponse.json(
        { message: "Company not found for this invitation." },
        { status: 404 },
      );
    }

    if (!isTenantActive(tenant)) {
      return NextResponse.json(
        { message: "This company is no longer active." },
        { status: 410 },
      );
    }

    return NextResponse.json({
      invite: {
        email: invite.email,
        name: invite.name,
        companyName: tenant.name,
        expiresAt: invite.expiresAt,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to validate invitation.", error: message },
      { status: 500 },
    );
  }
}
