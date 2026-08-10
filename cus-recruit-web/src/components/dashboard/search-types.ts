import type { Permission } from "@/lib/permissions";
import type { RecentVisit } from "@/lib/recent-visits";
import { PIPELINE_STAGES } from "@/lib/stages";
import type { JobPipeline } from "@/lib/types";

export type SearchFilter = "all" | "jobs" | "candidates" | "pages" | "actions" | "views";

export type SearchItem = {
  id: string;
  label: string;
  subtitle?: string;
  initials: string;
  color: string;
  category: Exclude<SearchFilter, "all">;
  href?: string;
  action?: () => void;
};

export const SEARCH_FILTERS: { key: SearchFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "jobs", label: "Jobs" },
  { key: "candidates", label: "Candidates" },
  { key: "pages", label: "Pages" },
  { key: "actions", label: "Actions" },
  { key: "views", label: "Views" },
];

const AVATAR_COLORS = [
  "bg-rose-100 text-rose-600",
  "bg-amber-100 text-amber-600",
  "bg-sky-100 text-sky-600",
  "bg-violet-100 text-violet-600",
  "bg-emerald-100 text-emerald-600",
  "bg-pink-100 text-pink-600",
];

export const SEARCH_RESULT_LIMIT = 12;

type PageDef = {
  label: string;
  href: string;
  permission?: Permission;
  requireAny?: Permission[];
  requireTenantAdmin?: boolean;
  initials: string;
  color: string;
};

export const SEARCH_PAGE_DEFS: PageDef[] = [
  {
    label: "Applications",
    href: "/dashboard/applications",
    permission: "applications.manage",
    initials: "AP",
    color: "bg-sky-100 text-sky-600",
  },
  {
    label: "Jobs",
    href: "/dashboard",
    permission: "jobs.manage",
    initials: "JB",
    color: "bg-amber-100 text-amber-600",
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    requireAny: ["jobs.manage", "applications.manage"],
    initials: "AN",
    color: "bg-violet-100 text-violet-600",
  },
  {
    label: "Team",
    href: "/dashboard/team",
    permission: "team.manage",
    initials: "TM",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    label: "Career Site",
    href: "/dashboard/career-site",
    permission: "career_site.manage",
    initials: "CS",
    color: "bg-pink-100 text-pink-600",
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    initials: "ST",
    color: "bg-muted text-foreground/60",
  },
  {
    label: "Email & document templates",
    href: "/dashboard/settings/templates",
    requireTenantAdmin: true,
    initials: "TP",
    color: "bg-primary/10 text-primary",
  },
];

export function getSearchInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function searchColorFor(index: number) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}

export function matchesSearchFilter(item: SearchItem, filter: SearchFilter) {
  return filter === "all" || item.category === filter;
}

export function matchesSearchQuery(item: SearchItem, query: string) {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return (
    item.label.toLowerCase().includes(q) ||
    (item.subtitle?.toLowerCase().includes(q) ?? false)
  );
}

export function recentVisitToSearchItem(visit: RecentVisit): SearchItem {
  return { ...visit };
}

export function flattenPipelineCandidates(pipelines: JobPipeline[]): SearchItem[] {
  const items: SearchItem[] = [];
  let index = 0;

  for (const pipeline of pipelines) {
    for (const stage of PIPELINE_STAGES) {
      for (const candidate of pipeline.candidates[stage.key] ?? []) {
        items.push({
          id: `candidate-${candidate.id}`,
          label: candidate.name,
          subtitle: pipeline.title || candidate.email,
          initials: candidate.initials || getSearchInitials(candidate.name),
          color: candidate.avatarColor || searchColorFor(index),
          category: "candidates",
          href: `/dashboard/candidates/${candidate.id}`,
        });
        index += 1;
      }
    }
  }

  return items;
}
