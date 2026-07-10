import { NextResponse } from "next/server";

import { verifyPassword } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeUser } from "@/lib/serialize";
import { createUserSession } from "@/lib/session-user";
import { isUserTenantActive } from "@/lib/tenant";
import { UserModel } from "@/models/user";

export async function POST(request: Request) {
  try {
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
      role: { $in: ["tenant_admin", "employee"] },
    });

    if (!user?.passwordHash || user.status !== "active") {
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

    if (user.emailVerified === false) {
      return NextResponse.json(
        {
          message: "Please verify your email before signing in.",
          needsVerification: true,
          email: user.email,
          name: user.name,
        },
        { status: 403 },
      );
    }

    if (!(await isUserTenantActive(user))) {
      return NextResponse.json(
        { message: "Your company has been deactivated." },
        { status: 403 },
      );
    }

    await createUserSession(user);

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
