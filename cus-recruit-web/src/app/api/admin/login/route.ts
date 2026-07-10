import { NextResponse } from "next/server";

import { verifyPassword, ensurePlatformAdmin } from "@/lib/auth";
import { ALL_PERMISSIONS } from "@/lib/permissions";
import { connectToDatabase } from "@/lib/mongodb";
import { createSession } from "@/lib/session";
import { serializeUser } from "@/lib/serialize";
import { UserModel } from "@/models/user";

export async function POST(request: Request) {
  try {
    await ensurePlatformAdmin();
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    if (!body.email?.trim() || !body.password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const user = await UserModel.findOne({
      email: body.email.trim().toLowerCase(),
      role: "platform_admin",
    });

    if (!user?.passwordHash) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 },
      );
    }

    const valid = await verifyPassword(body.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 },
      );
    }

    await createSession({
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      tenantId: user.tenantId ?? null,
      permissions: ALL_PERMISSIONS,
    });

    return NextResponse.json({
      message: "Signed in successfully.",
      user: serializeUser(user),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to sign in.", error: message },
      { status: 500 },
    );
  }
}
