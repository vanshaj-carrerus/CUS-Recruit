import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { normalizePermissions } from "@/lib/permissions";
import { serializeUser } from "@/lib/serialize";
import { UserModel } from "@/models/user";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { tenant } = await requireUserPermission("team.manage");
    const { id } = await context.params;

    const body = (await request.json()) as {
      permissions?: string[];
    };

    const permissions = normalizePermissions(body.permissions);

    if (permissions.length === 0) {
      return NextResponse.json(
        { message: "Select at least one permission." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const member = await UserModel.findOne({
      _id: id,
      tenantId: String(tenant._id),
      role: "employee",
    });

    if (!member) {
      return NextResponse.json({ message: "Employee not found." }, { status: 404 });
    }

    member.permissions = permissions;
    await member.save();

    return NextResponse.json({
      message: "Permissions updated successfully.",
      member: serializeUser(member),
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { tenant } = await requireUserPermission("team.manage");
    const { id } = await context.params;

    await connectToDatabase();

    const member = await UserModel.findOne({
      _id: id,
      tenantId: String(tenant._id),
      role: "employee",
    });

    if (!member) {
      return NextResponse.json({ message: "Employee not found." }, { status: 404 });
    }

    await UserModel.deleteOne({ _id: member._id });

    return NextResponse.json({ message: "Employee removed successfully." });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
