export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function createUniqueJobSlug(
  title: string,
  exists: (slug: string) => Promise<boolean>,
) {
  const base = slugify(title) || "role";
  let slug = base;
  let suffix = 1;

  while (await exists(slug)) {
    suffix += 1;
    slug = `${base}-${suffix}`;
  }

  return slug;
}
