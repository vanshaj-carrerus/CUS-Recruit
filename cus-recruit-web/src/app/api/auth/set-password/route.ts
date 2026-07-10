import { NextResponse } from "next/server";

import { hashPassword } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { normalizePermissions } from "@/lib/permissions";
import { getTenantById, isTenantActive } from "@/lib/tenant";
import { InviteModel } from "@/models/invite";
import { UserModel } from "@/models/user";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      token?: string;
      password?: string;
    };

    if (!body.token || !body.password) {
      return NextResponse.json(
        { message: "Token and password are required." },
        { status: 400 },
      );
    }

    if (body.password.length < 8) {
      return NextResponse.json(
        { message: "Password must be at least 8 characters." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const invite = await InviteModel.findOne({ token: body.token });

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

    const tenant = await getTenantById(invite.tenantId, { includeDeactivated: true });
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

    const user = await UserModel.findOne({
      email: invite.email,
      tenantId: invite.tenantId,
    });

    if (!user) {
      return NextResponse.json(
        { message: "User account not found." },
        { status: 404 },
      );
    }

    const passwordHash = await hashPassword(body.password);
    user.passwordHash = passwordHash;
    user.status = "active";
    user.emailVerified = false;

    if (invite.role === "employee") {
      user.permissions = normalizePermissions(invite.permissions);
    }

    await user.save();

    invite.acceptedAt = new Date();
    await invite.save();

    return NextResponse.json({
      message: "Account activated successfully. Please verify your email.",
      needsVerification: true,
      email: user.email,
      name: user.name,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to accept invitation.", error: message },
      { status: 500 },
    );
  }
}
