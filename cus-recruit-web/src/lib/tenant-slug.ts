import { slugify } from "@/lib/slug";
import { TenantModel } from "@/models/tenant";
import { connectToDatabase } from "@/lib/mongodb";

export async function createUniqueTenantSlug(name: string) {
  await connectToDatabase();

  const base = slugify(name) || "company";
  let slug = base;
  let suffix = 1;

  while (await TenantModel.findOne({ slug })) {
    suffix += 1;
    slug = `${base}-${suffix}`;
  }

  return slug;
}
