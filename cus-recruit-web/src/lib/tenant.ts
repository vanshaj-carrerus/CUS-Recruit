import { connectToDatabase } from "@/lib/mongodb";
import { DEFAULT_TENANT_NAME, DEFAULT_TENANT_SLUG } from "@/lib/constants";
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

export async function getTenantBySlug(slug: string) {
  await connectToDatabase();
  return TenantModel.findOne({ slug: slug.toLowerCase() });
}
