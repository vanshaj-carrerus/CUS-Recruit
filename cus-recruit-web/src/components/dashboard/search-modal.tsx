"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  AddCandidateModal,
  type AddCandidateFormData,
} from "@/components/dashboard/add-candidate-modal";
import { useSession } from "@/hooks/use-session";
import {
  REPORT_SIDEBAR,
  reportImpliesTab,
  type AnalyticsReport,
} from "@/lib/analytics";
import { redirectIfDeactivated } from "@/lib/api-auth";
import type { Permission } from "@/lib/permissions";
import {
  pushRecentVisit,
  readRecentVisits,
  type RecentVisit,
} from "@/lib/recent-visits";
import { PIPELINE_STAGES } from "@/lib/stages";
import type { Job, JobPipeline, JobWithCounts } from "@/lib/types";

type Filter = "all" | "jobs" | "candidates" | "pages" | "actions" | "views";

type SearchItem = {
  id: string;
  label: string;
  subtitle?: string;
  initials: string;
  color: string;
  category: Exclude<Filter, "all">;
  href?: string;
  action?: () => void;
};

const filters: { key: Filter; label: string }[] = [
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

const RESULT_LIMIT = 12;

type PageDef = {
  label: string;
  href: string;
  permission?: Permission;
  requireAny?: Permission[];
  initials: string;
  color: string;
};

const PAGE_DEFS: PageDef[] = [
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
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function colorFor(index: number) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}

function matchesFilter(item: SearchItem, filter: Filter) {
  return filter === "all" || item.category === filter;
}

function matchesQuery(item: SearchItem, query: string) {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return (
    item.label.toLowerCase().includes(q) ||
    (item.subtitle?.toLowerCase().includes(q) ?? false)
  );
}

function toSearchItem(visit: RecentVisit): SearchItem {
  return { ...visit };
}

function flattenPipelineCandidates(pipelines: JobPipeline[]): SearchItem[] {
  const items: SearchItem[] = [];
  let index = 0;

  for (const pipeline of pipelines) {
    for (const stage of PIPELINE_STAGES) {
      for (const candidate of pipeline.candidates[stage.key] ?? []) {
        items.push({
          id: `candidate-${candidate.id}`,
          label: candidate.name,
          subtitle: pipeline.title || candidate.email,
          initials: candidate.initials || getInitials(candidate.name),
          color: candidate.avatarColor || colorFor(index),
          category: "candidates",
          href: `/dashboard/candidates/${candidate.id}`,
        });
        index += 1;
      }
    }
  }

  return items;
}

function SearchRow({
  item,
  selected,
  onSelect,
  onActivate,
}: {
  item: SearchItem;
  selected: boolean;
  onSelect: () => void;
  onActivate: () => void;
}) {
  const className = `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
    selected ? "bg-primary text-white" : "text-foreground hover:bg-muted"
  }`;

  const content = (
    <>
      <span
        className={`grid h-8 w-8 shrink-0 place-content-center rounded-full text-xs font-bold ${
          selected ? "bg-white/20 text-white" : item.color
        }`}
      >
        {item.initials}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{item.label}</span>
        {item.subtitle ? (
          <span
            className={`block truncate text-xs ${
              selected ? "text-white/70" : "text-foreground/45"
            }`}
          >
            {item.subtitle}
          </span>
        ) : null}
      </span>
    </>
  );

  if (item.href) {
    return (
      <Link
        href={item.href}
        onClick={(e) => {
          e.preventDefault();
          onActivate();
        }}
        className={className}
        onMouseEnter={onSelect}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onActivate}
      className={className}
      onMouseEnter={onSelect}
    >
      {content}
    </button>
  );
}

function ResultSection({
  title,
  items,
  selectedIndex,
  startIndex,
  onSelectIndex,
  onActivate,
}: {
  title: string;
  items: SearchItem[];
  selectedIndex: number;
  startIndex: number;
  onSelectIndex: (index: number) => void;
  onActivate: (item: SearchItem) => void;
}) {
  if (items.length === 0) return null;

  return (
    <section className="mb-2">
      <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
        {title}
      </p>
      <div className="space-y-0.5">
        {items.map((item, offset) => {
          const index = startIndex + offset;
          return (
            <SearchRow
              key={item.id}
              item={item}
              selected={selectedIndex === index}
              onSelect={() => onSelectIndex(index)}
              onActivate={() => onActivate(item)}
            />
          );
        })}
      </div>
    </section>
  );
}

export function SearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { tenant, hasPermission, loading: sessionLoading } = useSession();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [recent, setRecent] = useState<RecentVisit[]>([]);
  const [jobs, setJobs] = useState<JobWithCounts[]>([]);
  const [candidateItems, setCandidateItems] = useState<SearchItem[]>([]);
  const [addJobs, setAddJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const loadedKindsRef = useRef<Set<"jobs" | "candidates">>(new Set());
  const loadSeqRef = useRef(0);

  const canJobs = hasPermission("jobs.manage");
  const canApplications = hasPermission("applications.manage");
  const canSeeJobs = canJobs || canApplications;
  const canAnalytics = canJobs || canApplications;

  const resolveNeededKinds = useCallback(
    (activeFilter: Filter, activeQuery: string): Array<"jobs" | "candidates"> => {
      const searching = activeQuery.trim().length > 0;
      const kinds: Array<"jobs" | "candidates"> = [];

      const needsJobs =
        activeFilter === "jobs" ||
        (activeFilter === "all" && searching) ||
        (activeFilter === "actions" && (canJobs || canApplications));

      const needsCandidates =
        activeFilter === "candidates" || (activeFilter === "all" && searching);

      if (needsJobs && canSeeJobs) kinds.push("jobs");
      if (needsCandidates && canApplications) kinds.push("candidates");

      return kinds;
    },
    [canApplications, canJobs, canSeeJobs],
  );

  const loadKinds = useCallback(
    async (kinds: Array<"jobs" | "candidates">) => {
      const missing = kinds.filter((kind) => !loadedKindsRef.current.has(kind));
      if (missing.length === 0) return;

      const seq = ++loadSeqRef.current;
      setIsLoading(true);

      try {
        const responses = await Promise.all(
          missing.map((kind) =>
            fetch(kind === "jobs" ? "/api/jobs" : "/api/candidates").then(
              async (response) => ({
                kind,
                response,
                data: await response.json(),
              }),
            ),
          ),
        );

        if (seq !== loadSeqRef.current) return;

        for (const { kind, response, data } of responses) {
          if (!response.ok) {
            if (redirectIfDeactivated(response, data, router.replace)) return;
            if (kind === "jobs") {
              setJobs([]);
              setAddJobs([]);
            } else {
              setCandidateItems([]);
            }
            loadedKindsRef.current.add(kind);
            continue;
          }

          if (kind === "jobs") {
            const list = (data.jobs ?? []) as JobWithCounts[];
            setJobs(list);
            setAddJobs(list);
          } else {
            const pipelines = (data.pipelines ?? []) as JobPipeline[];
            setCandidateItems(flattenPipelineCandidates(pipelines));
            if (!loadedKindsRef.current.has("jobs")) {
              setAddJobs((data.jobs ?? []) as Job[]);
            }
          }

          loadedKindsRef.current.add(kind);
        }
      } catch {
        if (seq !== loadSeqRef.current) return;
        if (missing.includes("jobs")) {
          setJobs([]);
          setAddJobs([]);
          loadedKindsRef.current.add("jobs");
        }
        if (missing.includes("candidates")) {
          setCandidateItems([]);
          loadedKindsRef.current.add("candidates");
        }
      } finally {
        if (seq === loadSeqRef.current) setIsLoading(false);
      }
    },
    [router],
  );

  useEffect(() => {
    if (!open) {
      setQuery("");
      setDebouncedQuery("");
      setFilter("all");
      setSelectedIndex(0);
      setShowShortcuts(false);
      loadedKindsRef.current = new Set();
      setJobs([]);
      setCandidateItems([]);
      return;
    }

    setRecent(readRecentVisits(tenant?.id));
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 0);

    return () => {
      document.body.style.overflow = "";
      window.clearTimeout(focusTimer);
    };
  }, [open, tenant?.id]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [query, open]);

  useEffect(() => {
    if (!open || sessionLoading) return;
    void loadKinds(resolveNeededKinds(filter, debouncedQuery));
  }, [open, sessionLoading, filter, debouncedQuery, loadKinds, resolveNeededKinds]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const pageItems = useMemo<SearchItem[]>(() => {
    return PAGE_DEFS.filter((page) => {
      if (page.requireAny) {
        return page.requireAny.some((permission) => hasPermission(permission));
      }
      return !page.permission || hasPermission(page.permission);
    }).map((page) => ({
      id: `page-${page.href}`,
      label: page.label,
      initials: page.initials,
      color: page.color,
      category: "pages" as const,
      href: page.href,
    }));
  }, [hasPermission]);

  const jobItems = useMemo<SearchItem[]>(
    () =>
      jobs.map((job, index) => ({
        id: `job-${job.id}`,
        label: job.title,
        subtitle: [job.team, job.location].filter(Boolean).join(" · ") || undefined,
        initials: getInitials(job.title),
        color: colorFor(index),
        category: "jobs" as const,
        href: `/dashboard/jobs/${job.id}`,
      })),
    [jobs],
  );

  const viewItems = useMemo<SearchItem[]>(() => {
    if (!canAnalytics) return [];
    const items: SearchItem[] = [
      {
        id: "view-overview",
        label: "Analytics overview",
        initials: "OV",
        color: "bg-violet-100 text-violet-600",
        category: "views",
        href: "/dashboard/analytics?tab=overview&report=overview",
      },
    ];

    for (const group of REPORT_SIDEBAR) {
      for (const report of group.items) {
        const tab = reportImpliesTab(report.key as AnalyticsReport);
        items.push({
          id: `view-${report.key}`,
          label: report.label,
          subtitle: group.group,
          initials: report.label.slice(0, 2).toUpperCase(),
          color: "bg-violet-100 text-violet-600",
          category: "views",
          href: `/dashboard/analytics?tab=${tab}&report=${report.key}`,
        });
      }
    }

    return items;
  }, [canAnalytics]);

  const openAddCandidate = useCallback(() => {
    void loadKinds(["jobs"]).then(() => {
      onClose();
      window.setTimeout(() => setAddOpen(true), 0);
    });
  }, [loadKinds, onClose]);

  const actionItems = useMemo<SearchItem[]>(() => {
    const items: SearchItem[] = [];

    if (canApplications) {
      items.push(
        {
          id: "action-add-candidate",
          label: "Add candidate",
          initials: "+",
          color: "bg-muted text-foreground/60",
          category: "actions",
          action: openAddCandidate,
        },
        {
          id: "action-add-referral",
          label: "Add referral",
          initials: "+",
          color: "bg-muted text-foreground/60",
          category: "actions",
          action: openAddCandidate,
        },
      );
    }

    if (canJobs) {
      items.push({
        id: "action-add-job",
        label: "Add job",
        initials: "+",
        color: "bg-muted text-foreground/60",
        category: "actions",
        href: "/dashboard/jobs/new",
      });
    }

    return items;
  }, [canApplications, canJobs, openAddCandidate]);

  const q = debouncedQuery.trim();
  const searching = q.length > 0;
  const isDebouncing = query.trim() !== debouncedQuery.trim();

  const filteredRecent = useMemo(
    () =>
      recent
        .map(toSearchItem)
        .filter((item) => matchesFilter(item, filter) && matchesQuery(item, q)),
    [recent, filter, q],
  );

  const filteredJobs = useMemo(
    () =>
      jobItems
        .filter((item) => matchesFilter(item, filter) && matchesQuery(item, q))
        .slice(0, RESULT_LIMIT),
    [jobItems, filter, q],
  );

  const filteredCandidates = useMemo(
    () =>
      candidateItems
        .filter((item) => matchesFilter(item, filter) && matchesQuery(item, q))
        .slice(0, RESULT_LIMIT),
    [candidateItems, filter, q],
  );

  const filteredPages = useMemo(
    () =>
      pageItems.filter(
        (item) => matchesFilter(item, filter) && matchesQuery(item, q),
      ),
    [pageItems, filter, q],
  );

  const filteredActions = useMemo(
    () =>
      actionItems.filter(
        (item) => matchesFilter(item, filter) && matchesQuery(item, q),
      ),
    [actionItems, filter, q],
  );

  const filteredViews = useMemo(
    () =>
      viewItems
        .filter((item) => matchesFilter(item, filter) && matchesQuery(item, q))
        .slice(0, RESULT_LIMIT),
    [viewItems, filter, q],
  );

  const sections = useMemo(() => {
    const list: { title: string; items: SearchItem[] }[] = [];

    if (!searching && filter === "all") {
      if (filteredRecent.length > 0) {
        list.push({ title: "Recent visits", items: filteredRecent });
      }
      if (filteredActions.length > 0) {
        list.push({ title: "Actions", items: filteredActions });
      }
      if (filteredPages.length > 0) {
        list.push({ title: "Pages", items: filteredPages });
      }
      return list;
    }

    if (filteredRecent.length > 0) {
      list.push({ title: "Recent visits", items: filteredRecent });
    }
    if (filteredJobs.length > 0) {
      list.push({ title: "Jobs", items: filteredJobs });
    }
    if (filteredCandidates.length > 0) {
      list.push({ title: "Candidates", items: filteredCandidates });
    }
    if (filteredPages.length > 0) {
      list.push({ title: "Pages", items: filteredPages });
    }
    if (filteredActions.length > 0) {
      list.push({ title: "Actions", items: filteredActions });
    }
    if (filteredViews.length > 0) {
      list.push({ title: "Views", items: filteredViews });
    }

    return list;
  }, [
    searching,
    filter,
    filteredRecent,
    filteredJobs,
    filteredCandidates,
    filteredPages,
    filteredActions,
    filteredViews,
  ]);

  const flatItems = useMemo(
    () => sections.flatMap((section) => section.items),
    [sections],
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [debouncedQuery, filter, sections]);

  const activateItem = useCallback(
    (item: SearchItem) => {
      if (item.href) {
        const visit: RecentVisit = {
          id: item.id,
          label: item.label,
          subtitle: item.subtitle,
          initials: item.initials,
          color: item.color,
          category: item.category,
          href: item.href,
        };
        setRecent(pushRecentVisit(tenant?.id, visit));
        onClose();
        router.push(item.href);
        return;
      }

      if (item.action) {
        item.action();
      }
    },
    [onClose, router, tenant?.id],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (flatItems.length === 0) return;
        setSelectedIndex((i) => Math.min(i + 1, flatItems.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = flatItems[selectedIndex];
        if (item) activateItem(item);
      } else if (e.key === "Escape") {
        if (showShortcuts) {
          setShowShortcuts(false);
          return;
        }
        onClose();
      }
    },
    [activateItem, flatItems, onClose, selectedIndex, showShortcuts],
  );

  const handleAddCandidate = async (data: AddCandidateFormData) => {
    setIsAdding(true);
    try {
      const response = await fetch("/api/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to add candidate.");
      }

      setAddOpen(false);
      setToast("Candidate added successfully.");
      loadedKindsRef.current.delete("candidates");
      if (open) void loadKinds(["candidates"]);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to add candidate.");
    } finally {
      setIsAdding(false);
    }
  };

  if (!open && !addOpen && !toast) return null;

  let runningIndex = 0;

  return (
    <>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <button
            type="button"
            aria-label="Close search"
            className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px]"
            onClick={onClose}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            className="surface-elevated relative w-full max-w-xl overflow-hidden rounded-xl border border-border bg-white shadow-[0_24px_80px_-20px_rgba(15,23,42,0.18)]"
            onKeyDown={handleKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
              <svg
                className="h-5 w-5 shrink-0 text-foreground/40"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                ref={inputRef}
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What do you want to do?"
                className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/40"
              />
              {isLoading || isDebouncing ? (
                <span className="shrink-0 text-[11px] text-foreground/35">
                  {isDebouncing ? "Waiting…" : "Searching…"}
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3">
              {filters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    filter === f.key
                      ? "border-primary/30 bg-secondary text-primary"
                      : "border-border bg-muted text-foreground/60 hover:text-foreground"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="max-h-[min(50vh,420px)] overflow-y-auto px-2 py-2">
              {sections.map((section) => {
                const startIndex = runningIndex;
                runningIndex += section.items.length;
                return (
                  <ResultSection
                    key={section.title}
                    title={section.title}
                    items={section.items}
                    selectedIndex={selectedIndex}
                    startIndex={startIndex}
                    onSelectIndex={setSelectedIndex}
                    onActivate={activateItem}
                  />
                );
              })}

              {flatItems.length === 0 && !isLoading ? (
                <p className="px-3 py-8 text-center text-sm text-foreground/45">
                  {searching
                    ? `No results for “${q}”`
                    : "No results found"}
                </p>
              ) : null}
            </div>

            <div className="relative flex items-center justify-end border-t border-border px-4 py-2.5">
              <button
                type="button"
                onClick={() => setShowShortcuts((value) => !value)}
                className="flex items-center gap-1.5 text-xs text-foreground/40 transition hover:text-foreground/70"
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                  />
                </svg>
                Shortcuts
              </button>

              {showShortcuts ? (
                <div className="absolute bottom-full right-3 mb-2 w-56 rounded-lg border border-border bg-white p-3 text-xs text-foreground/70 shadow-lg">
                  <ul className="space-y-2">
                    <li className="flex items-center justify-between gap-3">
                      <span>Open search</span>
                      <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">
                        ⌘K
                      </kbd>
                    </li>
                    <li className="flex items-center justify-between gap-3">
                      <span>Navigate</span>
                      <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">
                        ↑ ↓
                      </kbd>
                    </li>
                    <li className="flex items-center justify-between gap-3">
                      <span>Select</span>
                      <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">
                        Enter
                      </kbd>
                    </li>
                    <li className="flex items-center justify-between gap-3">
                      <span>Close</span>
                      <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">
                        Esc
                      </kbd>
                    </li>
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <AddCandidateModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAddCandidate}
        isSubmitting={isAdding}
        jobs={addJobs}
      />

      {toast ? (
        <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-foreground shadow-lg">
          {toast}
        </div>
      ) : null}
    </>
  );
}

export function useSearchShortcut(onOpen: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpen();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onOpen]);
}
