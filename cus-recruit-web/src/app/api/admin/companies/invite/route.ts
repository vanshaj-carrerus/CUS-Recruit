import { NextResponse } from "next/server";

import { generateInviteToken, ensurePlatformAdmin } from "@/lib/auth";
import { sendInviteEmail } from "@/lib/email";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeTenant } from "@/lib/serialize";
import { getSession } from "@/lib/session";
import { createUniqueTenantSlug } from "@/lib/tenant-slug";
import { InviteModel } from "@/models/invite";
import { TenantModel } from "@/models/tenant";
import { UserModel } from "@/models/user";

const INVITE_EXPIRY_DAYS = 7;

export async function POST(request: Request) {
  try {
    await ensurePlatformAdmin();
    const session = await getSession();

    if (!session || session.role !== "platform_admin") {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as {
      companyName?: string;
      adminName?: string;
      adminEmail?: string;
      slug?: string;
    };

    if (!body.companyName?.trim() || !body.adminName?.trim() || !body.adminEmail?.trim()) {
      return NextResponse.json(
        { message: "Company name, admin name, and email are required." },
        { status: 400 },
      );
    }

    const email = body.adminEmail.trim().toLowerCase();
    const companyName = body.companyName.trim();
    const adminName = body.adminName.trim();

    await connectToDatabase();

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: "A user with this email already exists." },
        { status: 409 },
      );
    }

    let slug = body.slug?.trim().toLowerCase();
    if (slug) {
      const slugTaken = await TenantModel.findOne({ slug });
      if (slugTaken) {
        return NextResponse.json(
          { message: "This company URL slug is already taken." },
          { status: 409 },
        );
      }
    } else {
      slug = await createUniqueTenantSlug(companyName);
    }

    const tenant = await TenantModel.create({
      name: companyName,
      slug,
    });

    const tenantId = String(tenant._id);

    const user = await UserModel.create({
      email,
      name: adminName,
      role: "tenant_admin",
      tenantId,
      status: "invited",
    });

    const token = generateInviteToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + INVITE_EXPIRY_DAYS);

    await InviteModel.create({
      token,
      email,
      name: adminName,
      tenantId,
      role: "tenant_admin",
      invitedBy: session.userId,
      expiresAt,
    });

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ??
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000");

    const inviteUrl = `${baseUrl}/accept-invite?token=${token}`;

    const emailResult = await sendInviteEmail({
      to: email,
      companyName,
      adminName,
      inviteUrl,
    });

    return NextResponse.json(
      {
        message: emailResult.sent
          ? "Company invited successfully. An email has been sent."
          : "Company invited. Email logged to server (configure SMTP to send).",
        company: {
          ...serializeTenant(tenant),
          adminEmail: user.email,
          adminName: user.name,
          adminStatus: user.status,
          invitePending: true,
        },
        inviteUrl: emailResult.sent ? undefined : inviteUrl,
      },
      { status: 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to invite company.", error: message },
      { status: 500 },
    );
  }
}
