import { NextResponse } from "next/server";

import { generateInviteToken } from "@/lib/auth";
import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { sendEmployeeInviteEmail } from "@/lib/email";
import { connectToDatabase } from "@/lib/mongodb";
import { normalizePermissions } from "@/lib/permissions";
import { serializeUser } from "@/lib/serialize";
import { InviteModel } from "@/models/invite";
import { UserModel } from "@/models/user";

const INVITE_EXPIRY_DAYS = 7;

export async function GET() {
  try {
    const { tenant } = await requireUserPermission("team.manage");
    await connectToDatabase();

    const tenantId = String(tenant._id);
    const members = await UserModel.find({
      tenantId,
      role: { $in: ["tenant_admin", "employee"] },
    }).sort({ createdAt: -1 });

    const pendingInvites = await InviteModel.find({
      tenantId,
      role: "employee",
      acceptedAt: null,
      expiresAt: { $gt: new Date() },
    });

    const inviteByEmail = new Map(
      pendingInvites.map((invite) => [invite.email, invite]),
    );

    const team = members.map((member) => ({
      ...serializeUser(member),
      invitePending:
        member.status === "invited" &&
        inviteByEmail.has(member.email),
    }));

    return NextResponse.json({ team, companyName: tenant.name });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const { session, user, tenant } = await requireUserPermission("team.manage");

    const body = (await request.json()) as {
      name?: string;
      email?: string;
      permissions?: string[];
    };

    if (!body.name?.trim() || !body.email?.trim()) {
      return NextResponse.json(
        { message: "Name and email are required." },
        { status: 400 },
      );
    }

    const email = body.email.trim().toLowerCase();
    const permissions = normalizePermissions(body.permissions);

    if (permissions.length === 0) {
      return NextResponse.json(
        { message: "Select at least one permission for this employee." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const existing = await UserModel.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { message: "A user with this email already exists." },
        { status: 409 },
      );
    }

    const tenantId = String(tenant._id);

    const employee = await UserModel.create({
      email,
      name: body.name.trim(),
      role: "employee",
      tenantId,
      status: "invited",
      permissions,
    });

    const token = generateInviteToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + INVITE_EXPIRY_DAYS);

    await InviteModel.create({
      token,
      email,
      name: body.name.trim(),
      tenantId,
      role: "employee",
      invitedBy: session.userId,
      expiresAt,
      permissions,
    });

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ??
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000");

    const inviteUrl = `${baseUrl}/accept-invite?token=${token}`;

    const emailResult = await sendEmployeeInviteEmail({
      to: email,
      companyName: tenant.name,
      employeeName: body.name.trim(),
      invitedBy: user.name,
      inviteUrl,
      permissions,
    });

    return NextResponse.json(
      {
        message: emailResult.sent
          ? "Employee invited successfully. An email has been sent."
          : "Employee invited. Email logged to server (configure SMTP to send).",
        member: {
          ...serializeUser(employee),
          invitePending: true,
        },
        inviteUrl: emailResult.sent ? undefined : inviteUrl,
      },
      { status: 201 },
    );
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
