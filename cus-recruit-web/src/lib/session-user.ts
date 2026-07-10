import { permissionsForSession } from "@/lib/authz";
import { createSession, type SessionPayload } from "@/lib/session";

interface SessionUser {
  _id: unknown;
  email: string;
  name: string;
  role: SessionPayload["role"];
  tenantId?: string | null;
  permissions?: string[];
}

export function buildSessionPayload(user: SessionUser): SessionPayload {
  return {
    userId: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role,
    tenantId: user.tenantId ?? null,
    permissions: permissionsForSession({
      role: user.role,
      permissions: user.permissions,
    } as Parameters<typeof permissionsForSession>[0]),
  };
}

export async function createUserSession(user: SessionUser) {
  await createSession(buildSessionPayload(user));
}
