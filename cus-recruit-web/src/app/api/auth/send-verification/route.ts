import { randomInt } from "crypto";

import { NextResponse } from "next/server";

import { sendVerificationCodeEmail } from "@/lib/email";
import { connectToDatabase } from "@/lib/mongodb";
import { isUserTenantActive } from "@/lib/tenant";
import { UserModel } from "@/models/user";
import {
  VERIFICATION_PURPOSES,
  VerificationCodeModel,
  type VerificationPurpose,
} from "@/models/verificationCode";

const CODE_EXPIRY_MS = 10 * 60 * 1000;

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();

    const body = (await request.json()) as {
      email?: string;
      name?: string;
      purpose?: VerificationPurpose;
    };

    const email = body.email?.trim().toLowerCase();
    const purpose = body.purpose ?? "verification";

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 },
      );
    }

    if (!VERIFICATION_PURPOSES.includes(purpose)) {
      return NextResponse.json(
        { error: "Invalid verification purpose" },
        { status: 400 },
      );
    }

    const user = await UserModel.findOne({ email });

    if (purpose === "verification" && !user) {
      return NextResponse.json({ error: "User not found" }, { status: 400 });
    }

    if (purpose === "login") {
      if (!user?.passwordHash || user.status !== "active") {
        return NextResponse.json(
          { error: "No active account found for this email" },
          { status: 400 },
        );
      }

      if (!(await isUserTenantActive(user))) {
        return NextResponse.json(
          { error: "This company has been deactivated." },
          { status: 403 },
        );
      }
    }

    const verificationCode = randomInt(100000, 999999).toString();
    const displayName = body.name?.trim() || user?.name;

    await VerificationCodeModel.findOneAndUpdate(
      { email, purpose },
      {
        email,
        code: verificationCode,
        purpose,
        expires: Date.now() + CODE_EXPIRY_MS,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    const emailResult = await sendVerificationCodeEmail({
      to: email,
      name: displayName,
      code: verificationCode,
      purpose,
    });

    if (!emailResult.sent && !emailResult.previewCode) {
      throw new Error("Missing EMAIL_USER or EMAIL_PASS environment variables");
    }

    return NextResponse.json(
      {
        message: emailResult.sent
          ? "Verification code sent"
          : "Verification code generated (email logged to server)",
        previewCode: emailResult.sent ? undefined : emailResult.previewCode,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error sending verification code:", {
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
    });

    return NextResponse.json(
      {
        error: "Failed to send verification code",
        details: error instanceof Error ? error.message : "Unknown error",
        redirect: "/login",
      },
      { status: 500 },
    );
  }
}
