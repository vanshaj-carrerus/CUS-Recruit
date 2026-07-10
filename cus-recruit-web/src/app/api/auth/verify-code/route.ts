import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import { serializeUser } from "@/lib/serialize";
import { createUserSession } from "@/lib/session-user";
import { isUserTenantActive } from "@/lib/tenant";
import { UserModel } from "@/models/user";
import {
  VERIFICATION_PURPOSES,
  VerificationCodeModel,
  type VerificationPurpose,
} from "@/models/verificationCode";

export async function POST(request: Request) {
  try {
    await connectToDatabase();

    const body = (await request.json()) as {
      email?: string;
      code?: string;
      purpose?: VerificationPurpose;
    };

    const email = body.email?.trim().toLowerCase();
    const code = body.code?.trim();
    const purpose = body.purpose ?? "verification";

    if (!email || !code) {
      return NextResponse.json(
        { error: "Email and code are required" },
        { status: 400 },
      );
    }

    if (!VERIFICATION_PURPOSES.includes(purpose)) {
      return NextResponse.json(
        { error: "Invalid verification purpose" },
        { status: 400 },
      );
    }

    const storedCode = await VerificationCodeModel.findOne({ email, purpose });

    if (!storedCode) {
      return NextResponse.json(
        { error: "No verification code found for this email" },
        { status: 400 },
      );
    }

    if (storedCode.expires < Date.now()) {
      await VerificationCodeModel.deleteOne({ email, purpose });
      return NextResponse.json(
        { error: "Verification code expired" },
        { status: 400 },
      );
    }

    if (storedCode.code !== code) {
      return NextResponse.json(
        { error: "Invalid verification code" },
        { status: 400 },
      );
    }

    const user = await UserModel.findOne({ email });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 400 });
    }

    if (purpose === "login") {
      if (!user.passwordHash || user.status !== "active") {
        return NextResponse.json(
          { error: "Account is not active" },
          { status: 400 },
        );
      }

      if (!(await isUserTenantActive(user))) {
        return NextResponse.json(
          { error: "Your company has been deactivated." },
          { status: 403 },
        );
      }

      user.emailVerified = true;
      await user.save();
      await VerificationCodeModel.deleteOne({ email, purpose });
      await createUserSession(user);

      return NextResponse.json(
        {
          message: "Signed in successfully",
          user: serializeUser(user),
        },
        { status: 200 },
      );
    }

    user.emailVerified = true;
    await user.save();
    await VerificationCodeModel.deleteOne({ email, purpose });

    return NextResponse.json(
      { message: "Verification successful" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error verifying code:", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
