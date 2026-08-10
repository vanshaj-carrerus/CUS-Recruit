"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { AddCandidateFormData } from "@/components/dashboard/add-candidate-modal";
import {
  flattenPipelineCandidates,
  matchesSearchFilter,
  matchesSearchQuery,
  recentVisitToSearchItem,
  SEARCH_PAGE_DEFS,
  SEARCH_RESULT_LIMIT,
  searchColorFor,
  getSearchInitials,
  type SearchFilter,
  type SearchItem,
} from "@/components/dashboard/search-types";
import { useSession } from "@/hooks/use-session";
import {
  REPORT_SIDEBAR,
  reportImpliesTab,
  type AnalyticsReport,
} from "@/lib/analytics";
import { redirectIfDeactivated } from "@/lib/api-auth";
import {
  pushRecentVisit,
  readRecentVisits,
  type RecentVisit,
} from "@/lib/recent-visits";
import type { Job, JobPipeline, JobWithCounts } from "@/lib/types";

type UseDashboardSearchOptions = {
  enabled: boolean;
  onNavigate?: () => void;
};

export function useDashboardSearch({ enabled, onNavigate }: UseDashboardSearchOptions) {
  const router = useRouter();
  const { user, tenant, hasPermission, loading: sessionLoading } = useSession();
  const isTenantAdmin = user?.role === "tenant_admin";

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [filter, setFilter] = useState<SearchFilter>("all");
  const [selectedIndex, setSelectedIndex] = useState(0);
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

  const reset = useCallback(() => {
    setQuery("");
    setDebouncedQuery("");
    setFilter("all");
    setSelectedIndex(0);
    loadedKindsRef.current = new Set();
    setJobs([]);
    setCandidateItems([]);
  }, []);

  const resolveNeededKinds = useCallback(
    (activeFilter: SearchFilter, activeQuery: string): Array<"jobs" | "candidates"> => {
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
    if (!enabled) return;
    setRecent(readRecentVisits(tenant?.id));
  }, [enabled, tenant?.id]);

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query, enabled]);

  useEffect(() => {
    if (!enabled || sessionLoading) return;
    void loadKinds(resolveNeededKinds(filter, debouncedQuery));
  }, [enabled, sessionLoading, filter, debouncedQuery, loadKinds, resolveNeededKinds]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const pageItems = useMemo<SearchItem[]>(() => {
    return SEARCH_PAGE_DEFS.filter((page) => {
      if (page.requireTenantAdmin) return isTenantAdmin;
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
  }, [hasPermission, isTenantAdmin]);

  const jobItems = useMemo<SearchItem[]>(
    () =>
      jobs.map((job, index) => ({
        id: `job-${job.id}`,
        label: job.title,
        subtitle: [job.team, job.location].filter(Boolean).join(" · ") || undefined,
        initials: getSearchInitials(job.title),
        color: searchColorFor(index),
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
      onNavigate?.();
      window.setTimeout(() => setAddOpen(true), 0);
    });
  }, [loadKinds, onNavigate]);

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
        .map(recentVisitToSearchItem)
        .filter((item) => matchesSearchFilter(item, filter) && matchesSearchQuery(item, q)),
    [recent, filter, q],
  );

  const filteredJobs = useMemo(
    () =>
      jobItems
        .filter((item) => matchesSearchFilter(item, filter) && matchesSearchQuery(item, q))
        .slice(0, SEARCH_RESULT_LIMIT),
    [jobItems, filter, q],
  );

  const filteredCandidates = useMemo(
    () =>
      candidateItems
        .filter((item) => matchesSearchFilter(item, filter) && matchesSearchQuery(item, q))
        .slice(0, SEARCH_RESULT_LIMIT),
    [candidateItems, filter, q],
  );

  const filteredPages = useMemo(
    () =>
      pageItems.filter(
        (item) => matchesSearchFilter(item, filter) && matchesSearchQuery(item, q),
      ),
    [pageItems, filter, q],
  );

  const filteredActions = useMemo(
    () =>
      actionItems.filter(
        (item) => matchesSearchFilter(item, filter) && matchesSearchQuery(item, q),
      ),
    [actionItems, filter, q],
  );

  const filteredViews = useMemo(
    () =>
      viewItems
        .filter((item) => matchesSearchFilter(item, filter) && matchesSearchQuery(item, q))
        .slice(0, SEARCH_RESULT_LIMIT),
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
        onNavigate?.();
        router.push(item.href);
        return;
      }

      if (item.action) {
        item.action();
      }
    },
    [onNavigate, router, tenant?.id],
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
      if (enabled) void loadKinds(["candidates"]);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to add candidate.");
    } finally {
      setIsAdding(false);
    }
  };

  return {
    query,
    setQuery,
    filter,
    setFilter,
    selectedIndex,
    setSelectedIndex,
    sections,
    flatItems,
    activateItem,
    isLoading,
    isDebouncing,
    searching,
    q,
    addOpen,
    setAddOpen,
    addJobs,
    isAdding,
    handleAddCandidate,
    toast,
    reset,
  };
}
