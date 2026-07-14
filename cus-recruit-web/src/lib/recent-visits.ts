export type RecentVisitCategory =
  | "jobs"
  | "candidates"
  | "pages"
  | "actions"
  | "views";

export type RecentVisit = {
  id: string;
  label: string;
  subtitle?: string;
  initials: string;
  color: string;
  category: RecentVisitCategory;
  href: string;
};

const MAX_RECENT = 8;

function storageKey(tenantId: string) {
  return `cus-recruit:recent-visits:${tenantId}`;
}

export function readRecentVisits(tenantId: string | null | undefined): RecentVisit[] {
  if (!tenantId || typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(storageKey(tenantId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentVisit[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.label === "string" &&
        typeof item.href === "string",
    );
  } catch {
    return [];
  }
}

export function pushRecentVisit(
  tenantId: string | null | undefined,
  visit: RecentVisit,
): RecentVisit[] {
  if (!tenantId || typeof window === "undefined") return [];

  const existing = readRecentVisits(tenantId).filter((item) => item.id !== visit.id);
  const next = [visit, ...existing].slice(0, MAX_RECENT);

  try {
    window.localStorage.setItem(storageKey(tenantId), JSON.stringify(next));
  } catch {
    // Ignore quota / private-mode failures.
  }

  return next;
}
