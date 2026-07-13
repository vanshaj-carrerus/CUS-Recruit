import { slugify } from "@/lib/slug";

/** Public career URL segment: `{jobId}-{title-slug}` (e.g. 67ab…c-web-developer). */
export function buildCareerJobSlug(job: { id: string; slug: string; title?: string }) {
  const titlePart = job.slug || slugify(job.title ?? "") || "role";
  return `${job.id}-${titlePart}`;
}

export function buildCareerJobPath(
  tenantSlug: string,
  job: { id: string; slug: string; title?: string },
) {
  return `/careers/${tenantSlug}/${buildCareerJobSlug(job)}`;
}

const OBJECT_ID_PREFIX = /^([a-f0-9]{24})-(.+)$/i;

export function parseCareerJobParam(param: string): {
  id: string | null;
  slug: string;
} {
  const normalized = param.trim().toLowerCase();
  const match = normalized.match(OBJECT_ID_PREFIX);
  if (match) {
    return { id: match[1], slug: match[2] };
  }
  return { id: null, slug: normalized };
}
