import { connectToDatabase } from "@/lib/mongodb";
import {
  getEffectivePermissions,
  hasPermission,
  type Permission,
} from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { getTenantById, isTenantActive } from "@/lib/tenant";
import { UserModel, type UserDocument } from "@/models/user";

export class AuthError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function requireAuthUser() {
  const session = await getSession();

  if (!session?.tenantId) {
    throw new AuthError("Unauthorized.", 401);
  }

  await connectToDatabase();
  const user = await UserModel.findById(session.userId);

  if (!user || user.status !== "active") {
    throw new AuthError("Unauthorized.", 401);
  }

  if (!["tenant_admin", "employee"].includes(user.role)) {
    throw new AuthError("Unauthorized.", 401);
  }

  if (user.tenantId !== session.tenantId) {
    throw new AuthError("Unauthorized.", 401);
  }

  return { session, user };
}

export async function requireTenantContext() {
  const { session, user } = await requireAuthUser();
  const tenant = await getTenantById(session.tenantId!);

  if (!tenant) {
    throw new AuthError("Company not found.", 404);
  }

  if (!isTenantActive(tenant)) {
    throw new AuthError("This company has been deactivated.", 403);
  }

  return { session, user, tenant };
}

export async function requireTenantAdmin() {
  const context = await requireTenantContext();

  if (context.user.role !== "tenant_admin") {
    throw new AuthError("Only company admins can perform this action.", 403);
  }

  return context;
}

export async function requireUserPermission(permission: Permission) {
  const context = await requireTenantContext();

  if (!hasPermission(context.user, permission)) {
    throw new AuthError("You do not have permission to perform this action.", 403);
  }

  return context;
}

export async function requireAnyPermission(...permissions: Permission[]) {
  const context = await requireTenantContext();
  const allowed = permissions.some((permission) =>
    hasPermission(context.user, permission),
  );

  if (!allowed) {
    throw new AuthError("You do not have permission to perform this action.", 403);
  }

  return context;
}

export function permissionsForSession(user: UserDocument) {
  return getEffectivePermissions({
    role: user.role,
    permissions: user.permissions,
  });
}

export function handleAuthError(error: unknown) {
  if (error instanceof AuthError) {
    return { message: error.message, status: error.status };
  }

  const message =
    error instanceof Error ? error.message : "Unexpected server error";
  return { message, status: 500 };
}
