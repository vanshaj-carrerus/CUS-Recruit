import { connectToDatabase } from "@/lib/mongodb";
import { DEFAULT_TENANT_NAME, DEFAULT_TENANT_SLUG } from "@/lib/constants";
import { getSession, type SessionPayload } from "@/lib/session";
import { TenantModel } from "@/models/tenant";

export async function ensureDefaultTenant() {
  await connectToDatabase();

  const existing = await TenantModel.findOne({ slug: DEFAULT_TENANT_SLUG });
  if (existing) {
    return existing;
  }

  return TenantModel.create({
    name: DEFAULT_TENANT_NAME,
    slug: DEFAULT_TENANT_SLUG,
  });
}

export async function getTenantBySlug(slug: string, options?: { includeDeactivated?: boolean }) {
  await connectToDatabase();

  const tenant = await TenantModel.findOne({ slug: slug.toLowerCase() });
  if (!tenant) {
    return null;
  }

  if (!options?.includeDeactivated && tenant.status === "deactivated") {
    return null;
  }

  return tenant;
}

export async function getTenantById(id: string, options?: { includeDeactivated?: boolean }) {
  await connectToDatabase();

  const tenant = await TenantModel.findById(id);
  if (!tenant) {
    return null;
  }

  if (!options?.includeDeactivated && tenant.status === "deactivated") {
    return null;
  }

  return tenant;
}

export function isTenantActive(tenant: { status?: string | null }) {
  return tenant.status !== "deactivated";
}

export async function isUserTenantActive(user: { tenantId?: string | null }) {
  if (!user.tenantId) {
    return false;
  }

  const tenant = await getTenantById(user.tenantId, { includeDeactivated: true });
  return Boolean(tenant && isTenantActive(tenant));
}

export async function getSessionTenant() {
  const session = await getSession();
  if (!session?.tenantId) {
    return null;
  }

  return getTenantById(session.tenantId);
}

export async function requireSessionTenant() {
  const tenant = await getSessionTenant();
  if (!tenant) {
    throw new Error("No tenant associated with this account.");
  }
  return tenant;
}

export function isPlatformAdmin(session: SessionPayload | null) {
  return session?.role === "platform_admin";
}
