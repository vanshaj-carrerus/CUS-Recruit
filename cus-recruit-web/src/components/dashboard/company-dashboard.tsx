"use client";

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy } from "@dnd-kit/sortable";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { useSession } from "@/hooks/use-session";
import { useDashboardLayout, type DashboardWidgetId } from "@/hooks/use-dashboard-layout";
import { DashboardWidgetFrame } from "@/components/dashboard/dashboard-widget-frame";
import { WIDGET_REGISTRY } from "@/components/dashboard/dashboard-widget-registry";
import { OPEN_MEETING_EVENT, OPEN_MEETING_FLAG } from "@/components/dashboard/tenant-admin-header";
import { WidgetLibraryTray } from "@/components/dashboard/widget-library-tray";
import { MyTodosWidget } from "@/components/dashboard/my-todos-widget";
import {
  ScheduleInterviewModal,
  type ScheduleInterviewFormData,
} from "@/components/dashboard/schedule-interview-modal";
import { PastMeetingsModal } from "@/components/dashboard/past-meetings-modal";
import { toLocalDateTimeParts } from "@/lib/interview-schedule";
import {
  AWAITING_REVIEW_STAGES,
  PIPELINE_STAGES,
  PRIMARY_PIPELINE_STAGES,
  emptyStageCounts,
  isExcludedFromActivePipeline,
  type PipelineStage,
} from "@/lib/stages";
import type { JobPipeline } from "@/lib/types";

type DashboardStats = {
  openJobs: number;
  jobsThisWeek: number;
  activeApplications: number;
  pendingAudit: number;
  interviewsNext48h: number;
  avgTimeToHireDays: number | null;
};

type InterviewItem = {
  id: string;
  token: string;
  topic: string;
  startTime: string | null;
  durationMinutes: number;
  timezone: string;
  candidateJoinPath: string;
  candidateId?: string | null;
  jobId?: string | null;
};

type FeedItem = {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  jobId?: string;
  jobTitle: string;
  status?: PipelineStage;
  appliedAgo: string;
  tags: string[];
  matchScore: number | null;
  badge: "AI+" | "NEW" | "PRO" | null;
  resumeUrl: string;
  createdAt: number;
};

type FeedJobOption = { id: string; title: string };

type AgentLog = {
  time: string;
  message: string;
};

type TopJobItem = {
  id: string;
  title: string;
  applicants: number;
  hired: number;
};

type StaleCandidateItem = {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  jobTitle: string;
  status: PipelineStage;
  daysWaiting: number;
};

type TagCount = {
  tag: string;
  count: number;
};

type TeamSnapshot = {
  total: number;
  pendingInvites: number;
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatToday() {
  return new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function AnimatedNumber({ value }: { value?: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (typeof value !== "number") {
      setDisplay(0);
      return;
    }
    const start = performance.now();
    const duration = 1200;
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  if (typeof value !== "number") return <span>—</span>;
  return <span>{display}</span>;
}

function formatClock(date: Date) {
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function formatInterviewTime(iso: string | null, timezone: string) {
  if (!iso) return "TBD";
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
      timeZone: timezone || undefined,
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
  }
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function scheduleDayLabel(date: Date, now = new Date()) {
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (dayKey(date) === dayKey(now)) {
    return `Today, ${date.toLocaleString(undefined, { month: "short", day: "numeric" })}`;
  }
  if (dayKey(date) === dayKey(tomorrow)) {
    return `Tomorrow, ${date.toLocaleString(undefined, { month: "short", day: "numeric" })}`;
  }
  return date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function buildAgentLogs(
  feed: FeedItem[],
  interviews: InterviewItem[],
  openJobTitles: string[],
): AgentLog[] {
  const logs: AgentLog[] = [];
  const now = new Date();

  const push = (offsetSec: number, message: string) => {
    const t = new Date(now.getTime() - offsetSec * 1000);
    logs.push({ time: formatClock(t), message });
  };

  if (openJobTitles[0]) {
    push(12, `Scanning LinkedIn for "${openJobTitles[0]}"…`);
  }
  if (feed[0]) {
    push(48, `Scored ${feed[0].name} — ${feed[0].matchScore ?? 72}% pipeline fit.`);
  }
  if (interviews[0]) {
    push(95, `Synced Zoom lobby for "${interviews[0].topic}".`);
  }
  if (feed[1]) {
    push(140, `Analyzing sentiment on ${feed[1].name}'s application notes…`);
  }
  if (openJobTitles[1]) {
    push(210, `Sourcing shortlist for "${openJobTitles[1]}".`);
  }
  push(280, "Agent heartbeat OK — queue healthy.");

  return logs.slice(0, 5);
}

export function CompanyDashboard() {
  const { user, tenant, hasPermission, loading: sessionLoading } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [scheduleLoadError, setScheduleLoadError] = useState<string | null>(null);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedJobs, setFeedJobs] = useState<FeedJobOption[]>([]);
  const [feedStages, setFeedStages] = useState<PipelineStage[]>([]);
  const [openJobTitles, setOpenJobTitles] = useState<string[]>([]);
  const [sortMode, setSortMode] = useState<"match" | "recent">("match");
  const [feedFilterOpen, setFeedFilterOpen] = useState(false);
  const [feedJobFilter, setFeedJobFilter] = useState("all");
  const [feedStatusFilter, setFeedStatusFilter] = useState<PipelineStage | "all">("all");
  const [feedSearch, setFeedSearch] = useState("");
  const [debouncedFeedSearch, setDebouncedFeedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [pastMeetingsOpen, setPastMeetingsOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [lastCreatedLink, setLastCreatedLink] = useState<string | null>(null);
  const [editingInterview, setEditingInterview] = useState<InterviewItem | null>(null);
  const [updatingInterview, setUpdatingInterview] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [stageFunnel, setStageFunnel] = useState<Record<PipelineStage, number> | null>(null);
  const [topJobs, setTopJobs] = useState<TopJobItem[]>([]);
  const [staleCandidates, setStaleCandidates] = useState<StaleCandidateItem[]>([]);
  const [trendingTags, setTrendingTags] = useState<TagCount[]>([]);
  const [teamSnapshot, setTeamSnapshot] = useState<TeamSnapshot | null>(null);
  const canManageApps = hasPermission("applications.manage");
  const canManageJobs = hasPermission("jobs.manage");
  const canManageTeam = hasPermission("team.manage");

  const [editing, setEditing] = useState(false);
  const {
    visibleOrder,
    hiddenWidgets,
    reorderVisible,
    hideWidget,
    showWidget,
    resetLayout,
  } = useDashboardLayout(user?.id);

  const dndSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const handleWidgetDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const oldIndex = visibleOrder.indexOf(active.id as DashboardWidgetId);
      const newIndex = visibleOrder.indexOf(over.id as DashboardWidgetId);
      if (oldIndex === -1 || newIndex === -1) return;
      reorderVisible(arrayMove(visibleOrder, oldIndex, newIndex));
    },
    [visibleOrder, reorderVisible],
  );

  const dashboardRequestIdRef = useRef(0);

  const loadDashboard = useCallback(async () => {
    const requestId = ++dashboardRequestIdRef.current;
    setLoading(true);
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

    let nextStats: DashboardStats = {
      openJobs: 0,
      jobsThisWeek: 0,
      activeApplications: 0,
      pendingAudit: 0,
      interviewsNext48h: 0,
      avgTimeToHireDays: null,
    };
    let nextInterviews: InterviewItem[] = [];
    let nextScheduleError: string | null = null;
    let nextTitles: string[] = [];
    let nextStageFunnel: Record<PipelineStage, number> = emptyStageCounts();
    let nextTopJobs: TopJobItem[] = [];
    let nextTeamSnapshot: TeamSnapshot | null = null;
    let nextStaleCandidates: StaleCandidateItem[] = [];
    let nextTrendingTags: TagCount[] = [];

    const requests: Promise<void>[] = [];

    if (canManageJobs || canManageApps) {
      requests.push(
        fetch("/api/jobs")
          .then(async (res) => {
            if (!res.ok) return;
            const payload = await res.json();
            const jobs = (payload.jobs ?? []) as Array<{
              id: string;
              title: string;
              status: string;
              createdAt: string;
              stageCounts?: Record<string, number>;
            }>;
            const published = jobs.filter((j) => j.status === "published");
            nextTitles = published.map((j) => j.title).slice(0, 4);
            nextStats.openJobs = published.length;
            nextStats.jobsThisWeek = published.filter(
              (j) => new Date(j.createdAt).getTime() >= weekAgo,
            ).length;

            let active = 0;
            let pending = 0;
            const funnel = emptyStageCounts();
            const ranked: TopJobItem[] = [];
            for (const job of jobs) {
              const counts = job.stageCounts ?? {};
              let jobTotal = 0;
              for (const [stage, count] of Object.entries(counts)) {
                const n = typeof count === "number" ? count : 0;
                if (!isExcludedFromActivePipeline(stage)) active += n;
                if (AWAITING_REVIEW_STAGES.includes(stage as (typeof AWAITING_REVIEW_STAGES)[number])) {
                  pending += n;
                }
                if (stage in funnel) {
                  funnel[stage as PipelineStage] += n;
                }
                jobTotal += n;
              }
              if (job.status === "published") {
                ranked.push({
                  id: job.id,
                  title: job.title,
                  applicants: jobTotal,
                  hired: counts.hired ?? 0,
                });
              }
            }
            nextStats.activeApplications = active;
            nextStats.pendingAudit = pending;
            nextStageFunnel = funnel;
            nextTopJobs = ranked
              .filter((job) => job.applicants > 0)
              .sort((a, b) => b.applicants - a.applicants)
              .slice(0, 5);
          })
          .catch(() => undefined),
      );
    }

    if (canManageTeam) {
      requests.push(
        fetch("/api/team")
          .then(async (res) => {
            if (!res.ok) return;
            const payload = await res.json();
            const team = (payload.team ?? []) as Array<{ invitePending?: boolean }>;
            nextTeamSnapshot = {
              total: team.length,
              pendingInvites: team.filter((m) => m.invitePending).length,
            };
          })
          .catch(() => undefined),
      );
    }

    if (canManageApps) {
      requests.push(
        fetch("/api/dashboard/meetings")
          .then(async (res) => {
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) {
              throw new Error(
                (payload as { message?: string }).message ||
                "Could not load your schedule.",
              );
            }
            nextInterviews = (payload.meetings ?? []) as InterviewItem[];
            if (typeof payload.interviewsNext48h === "number") {
              nextStats.interviewsNext48h = payload.interviewsNext48h;
            }
          })
          .catch((error) => {
            nextScheduleError =
              error instanceof Error ? error.message : "Could not load your schedule.";
          }),
      );

      requests.push(
        fetch("/api/candidates")
          .then(async (res) => {
            if (!res.ok) return;
            const payload = await res.json();
            const pipelines = (payload.pipelines ?? []) as JobPipeline[];
            const jobsById = new Map(
              ((payload.jobs ?? []) as Array<{ id: string; requirementTags?: string[] }>).map(
                (j) => [j.id, j.requirementTags ?? []],
              ),
            );
            const hiredDays: number[] = [];
            const tagFreq = new Map<string, number>();
            const stale: StaleCandidateItem[] = [];
            const now = Date.now();

            for (const pipeline of pipelines) {
              const jobTags = jobsById.get(pipeline.id) ?? [];
              for (const stage of Object.keys(pipeline.candidates) as Array<
                keyof typeof pipeline.candidates
              >) {
                for (const c of pipeline.candidates[stage] ?? []) {
                  const createdAt = new Date(c.createdAt).getTime();
                  if (c.status === "hired") {
                    hiredDays.push(
                      Math.max(
                        1,
                        Math.round((Date.now() - createdAt) / (24 * 60 * 60 * 1000)),
                      ),
                    );
                  }
                  if (isExcludedFromActivePipeline(c.status)) continue;
                  for (const tag of c.tags?.length ? c.tags : jobTags) {
                    tagFreq.set(tag, (tagFreq.get(tag) ?? 0) + 1);
                  }
                  if (
                    AWAITING_REVIEW_STAGES.includes(
                      c.status as (typeof AWAITING_REVIEW_STAGES)[number],
                    )
                  ) {
                    const daysWaiting = Math.floor(
                      (now - createdAt) / (24 * 60 * 60 * 1000),
                    );
                    if (daysWaiting >= 2) {
                      stale.push({
                        id: c.id,
                        name: c.name,
                        initials: c.initials,
                        avatarColor: c.avatarColor,
                        jobTitle: pipeline.title,
                        status: c.status,
                        daysWaiting,
                      });
                    }
                  }
                }
              }
            }

            if (hiredDays.length > 0) {
              nextStats.avgTimeToHireDays = Math.round(
                hiredDays.reduce((a, b) => a + b, 0) / hiredDays.length,
              );
            }
            nextStaleCandidates = stale
              .sort((a, b) => b.daysWaiting - a.daysWaiting)
              .slice(0, 5);
            nextTrendingTags = [...tagFreq.entries()]
              .sort((a, b) => b[1] - a[1])
              .slice(0, 8)
              .map(([tag, count]) => ({ tag, count }));
          })
          .catch(() => undefined),
      );
    }

    await Promise.all(requests);

    // A newer loadDashboard() call may have already resolved while this one was
    // in flight (e.g. the initial mount fetch racing a post-create refresh) —
    // ignore this stale response so it can't clobber fresher state.
    if (dashboardRequestIdRef.current !== requestId) return;

    setStats(nextStats);
    setInterviews(nextInterviews);
    setScheduleLoadError(nextScheduleError);
    setOpenJobTitles(nextTitles);
    setStageFunnel(nextStageFunnel);
    setTopJobs(nextTopJobs);
    setTeamSnapshot(nextTeamSnapshot);
    setStaleCandidates(nextStaleCandidates);
    setTrendingTags(nextTrendingTags);
    setLoading(false);
  }, [canManageApps, canManageJobs, canManageTeam]);

  const loadApplicationFeed = useCallback(async () => {
    if (!canManageApps) {
      setFeed([]);
      return;
    }

    setFeedLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("sort", sortMode);
      params.set("limit", "5");
      if (feedJobFilter !== "all") params.set("jobId", feedJobFilter);
      if (feedStatusFilter !== "all") params.set("status", feedStatusFilter);
      if (debouncedFeedSearch.trim()) params.set("q", debouncedFeedSearch.trim());

      const response = await fetch(`/api/dashboard/application-feed?${params.toString()}`);
      const payload = (await response.json()) as {
        items?: FeedItem[];
        jobs?: FeedJobOption[];
        stages?: PipelineStage[];
        message?: string;
      };

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to load application feed.");
      }

      setFeed(payload.items ?? []);
      if (payload.jobs) setFeedJobs(payload.jobs);
      if (payload.stages) setFeedStages(payload.stages);
    } catch {
      setFeed([]);
    } finally {
      setFeedLoading(false);
    }
  }, [canManageApps, sortMode, feedJobFilter, feedStatusFilter, debouncedFeedSearch]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedFeedSearch(feedSearch), 300);
    return () => clearTimeout(timer);
  }, [feedSearch]);

  useEffect(() => {
    if (sessionLoading) return;
    void loadDashboard();
  }, [loadDashboard, sessionLoading]);

  useEffect(() => {
    if (sessionLoading) return;
    void loadApplicationFeed();
  }, [loadApplicationFeed, sessionLoading]);

  const openScheduleModal = () => {
    setCreateError(null);
    setScheduleOpen(true);
  };

  const handleCreateInterview = async (data: ScheduleInterviewFormData) => {
    setCreating(true);
    setCreateError(null);
    setLastCreatedLink(null);
    setCopied(false);

    try {
      const localStart = new Date(`${data.date}T${data.time}`);
      if (Number.isNaN(localStart.getTime())) {
        throw new Error("Enter a valid date and start time.");
      }
      if (localStart.getTime() < Date.now() - 60_000) {
        throw new Error("Interview start time must be in the future.");
      }

      const typeLabel = data.interviewType
        ? (
          {
            screening: "Phone / screening",
            technical: "Technical",
            behavioral: "Behavioral / culture",
            hiring_manager: "Hiring manager",
            final: "Final round",
            other: "Other",
          } as Record<string, string>
        )[data.interviewType]
        : "";

      const agendaParts = [
        typeLabel ? `Interview type: ${typeLabel}` : "",
        data.agenda.trim(),
      ].filter(Boolean);

      const response = await fetch("/api/zoom/create-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: data.topic.trim(),
          startTime: localStart.toISOString(),
          durationMinutes: data.durationMinutes,
          timezone: data.timezone.trim() || "UTC",
          agenda: agendaParts.join("\n\n") || undefined,
          jobId: data.jobId || undefined,
          candidateId: data.candidateId || undefined,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "Could not create interview.");
      }

      const path = payload.candidateJoinPath as string;
      setLastCreatedLink(path);
      setScheduleOpen(false);
      await loadDashboard();

      if (typeof navigator !== "undefined" && navigator.clipboard && path) {
        const absolute =
          payload.candidateJoinUrl || `${window.location.origin}${path}`;
        await navigator.clipboard.writeText(absolute).catch(() => undefined);
        setCopied(true);
      }
    } catch (error) {
      setCreateError(
        error instanceof Error ? error.message : "Failed to create interview.",
      );
    } finally {
      setCreating(false);
    }
  };

  const editingFormData = useMemo(() => {
    if (!editingInterview) return undefined;
    const { date, time } = editingInterview.startTime
      ? toLocalDateTimeParts(editingInterview.startTime)
      : { date: "", time: "" };
    return {
      topic: editingInterview.topic,
      date,
      time,
      durationMinutes: editingInterview.durationMinutes,
      timezone: editingInterview.timezone,
      jobId: editingInterview.jobId ?? "",
      candidateId: editingInterview.candidateId ?? "",
    } satisfies Partial<ScheduleInterviewFormData>;
  }, [editingInterview]);

  const handleUpdateInterview = async (data: ScheduleInterviewFormData) => {
    if (!editingInterview) return;
    setUpdatingInterview(true);
    setUpdateError(null);

    try {
      const localStart = new Date(`${data.date}T${data.time}`);
      if (Number.isNaN(localStart.getTime())) {
        throw new Error("Enter a valid date and start time.");
      }
      if (localStart.getTime() < Date.now() - 60_000) {
        throw new Error("Interview start time must be in the future.");
      }

      const response = await fetch(`/api/zoom/interviews/${editingInterview.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: data.topic.trim(),
          startTime: localStart.toISOString(),
          durationMinutes: data.durationMinutes,
          timezone: data.timezone.trim() || "UTC",
          jobId: data.jobId || null,
          candidateId: data.candidateId || null,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "Could not update interview.");
      }

      setEditingInterview(null);
      await loadDashboard();
    } catch (error) {
      setUpdateError(
        error instanceof Error ? error.message : "Failed to update interview.",
      );
    } finally {
      setUpdatingInterview(false);
    }
  };

  const feedFiltersActive =
    feedJobFilter !== "all" ||
    feedStatusFilter !== "all" ||
    Boolean(feedSearch.trim()) ||
    Boolean(debouncedFeedSearch.trim());

  const scheduleGroups = useMemo(() => {
    // API already returns upcoming meetings first; show up to 3 soonest.
    const upcoming = interviews
      .filter((i) => i.startTime)
      .map((i) => ({ ...i, at: new Date(i.startTime as string) }))
      .filter((i) => i.at.getTime() >= Date.now() - 60_000)
      .slice(0, 3);

    const groups: { label: string; items: typeof upcoming }[] = [];
    for (const item of upcoming) {
      const label = scheduleDayLabel(item.at);
      const existing = groups.find((g) => g.label === label);
      if (existing) existing.items.push(item);
      else groups.push({ label, items: [item] });
    }
    return groups;
  }, [interviews]);

  const agentLogs = useMemo(
    () => buildAgentLogs(feed, interviews, openJobTitles),
    [feed, interviews, openJobTitles],
  );

  const isLoading = loading || sessionLoading;
  const firstName = user?.name?.split(" ")[0] ?? "there";

  // Header "Add meeting": opens the modal here, either via an event (already on this page)
  // or a one-shot sessionStorage flag (navigated here from another dashboard page).
  useEffect(() => {
    const open = () => {
      setCreateError(null);
      setScheduleOpen(true);
    };
    window.addEventListener(OPEN_MEETING_EVENT, open);
    let pending = false;
    try {
      pending = window.sessionStorage.getItem(OPEN_MEETING_FLAG) === "1";
      if (pending) window.sessionStorage.removeItem(OPEN_MEETING_FLAG);
    } catch {
      // storage unavailable
    }
    const timer = pending ? window.setTimeout(open, 0) : undefined;
    return () => {
      window.removeEventListener(OPEN_MEETING_EVENT, open);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  const renderWidget = (id: DashboardWidgetId): ReactNode => {
    switch (id) {
      case "kpi-jobs":
        return (
          <KpiCard
            label="Total active jobs"
            value={stats?.openJobs}
            chip={
              typeof stats?.jobsThisWeek === "number" && stats.jobsThisWeek > 0
                ? `+${stats.jobsThisWeek} this week`
                : "Published roles"
            }
            tone="success"
            href={canManageJobs ? "/dashboard/jobs" : undefined}
            loading={isLoading}
          />
        );
      case "kpi-applications":
        return (
          <KpiCard
            label="Active applications"
            value={stats?.activeApplications}
            chip={
              typeof stats?.pendingAudit === "number"
                ? `${stats.pendingAudit} pending AI audit`
                : "In pipeline"
            }
            tone="primary"
            href={canManageApps ? "/dashboard/applications" : undefined}
            loading={isLoading}
          />
        );
      case "kpi-interviews":
        return (
          <KpiCard
            label="Upcoming interviews"
            value={stats?.interviewsNext48h}
            chip="Next 48h"
            tone="muted"
            onClick={canManageApps ? () => openScheduleModal() : undefined}
            loading={isLoading}
          />
        );
      case "kpi-time-to-hire":
        return (
          <KpiCard
            label="Avg time-to-hire"
            value={stats?.avgTimeToHireDays ?? undefined}
            unit="days"
            chip="(Benchmark: 22)"
            tone="plain"
            href={canManageApps || canManageJobs ? "/dashboard/analytics" : undefined}
            loading={isLoading}
          />
        );
      case "application-feed":
        return (
          <Card className="flex flex-col overflow-hidden px-5 pb-3 pt-5 sm:px-6">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold tracking-tight text-foreground">Application Feed</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSortMode((m) => (m === "match" ? "recent" : "match"))}
                  className={`${PILL} bg-secondary hover:bg-muted`}
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16m0 0l-3-3m3 3l3-3M17 20V4m0 0l-3 3m3-3l3 3" />
                  </svg>
                  Sort: {sortMode === "match" ? "High Match" : "Recent"}
                </button>
                <button
                  type="button"
                  onClick={() => setFeedFilterOpen((open) => !open)}
                  className={`${PILL} ${
                    feedFilterOpen || feedFiltersActive
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-secondary"
                  }`}
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18l-7 8.5V19l-4 2v-8.5L3 4z" />
                  </svg>
                  Filter{feedFiltersActive ? " · On" : ""}
                </button>
              </div>
            </div>

            {feedFilterOpen && canManageApps ? (
              <div className="mb-2 flex flex-wrap items-center gap-2 rounded-xl bg-secondary/50 p-2.5">
                <input
                  type="search"
                  value={feedSearch}
                  onChange={(e) => setFeedSearch(e.target.value)}
                  placeholder="Search candidates…"
                  className={`${FIELD} w-44`}
                />
                <select
                  value={feedJobFilter}
                  onChange={(e) => setFeedJobFilter(e.target.value)}
                  className={FIELD}
                >
                  <option value="all">All positions</option>
                  {feedJobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title}
                    </option>
                  ))}
                </select>
                <select
                  value={feedStatusFilter}
                  onChange={(e) => setFeedStatusFilter(e.target.value as PipelineStage | "all")}
                  className={FIELD}
                >
                  <option value="all">All stages</option>
                  {feedStages.map((stage) => (
                    <option key={stage} value={stage}>
                      {PIPELINE_STAGES.find((item) => item.key === stage)?.label ?? stage}
                    </option>
                  ))}
                </select>
                {feedFiltersActive ? (
                  <button
                    type="button"
                    onClick={() => {
                      setFeedJobFilter("all");
                      setFeedStatusFilter("all");
                      setFeedSearch("");
                    }}
                    className="cursor-pointer px-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Clear
                  </button>
                ) : null}
              </div>
            ) : null}

            <div className="flex flex-1 flex-col">
              {!canManageApps ? (
                <EmptyState title="Applications permission required to view the feed." />
              ) : isLoading || feedLoading ? (
                <div className="space-y-2 py-1">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-[68px] animate-pulse rounded-xl bg-secondary/60" />
                  ))}
                </div>
              ) : feed.length === 0 ? (
                <EmptyState
                  title={feedFiltersActive ? "No matching applications" : "No applications yet"}
                  body={
                    feedFiltersActive
                      ? "Try adjusting your filters."
                      : "New candidates will appear here as they apply."
                  }
                />
              ) : (
                feed.map((item) => <FeedRow key={item.id} item={item} />)
              )}
            </div>
          </Card>
        );
      case "daily-schedule":
        return (
          <Card className="p-5">
            <CardLabel
              action={
                canManageApps && (
                  <div className="flex shrink-0 items-center gap-3">
                    <button type="button" onClick={() => setPastMeetingsOpen(true)} className={LABEL_LINK}>
                      Past 30 days
                    </button>
                    <button
                      type="button"
                      onClick={() => openScheduleModal()}
                      className={`${LABEL_LINK} text-primary/80 hover:text-primary`}
                    >
                      + Add
                    </button>
                  </div>
                )
              }
            >
              Daily schedule
            </CardLabel>

            <div className="mt-4">
              {!canManageApps ? (
                <p className="py-6 text-center text-xs text-foreground/40">Applications permission required.</p>
              ) : isLoading ? (
                <div className="space-y-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-12 animate-pulse rounded-xl bg-secondary/60" />
                  ))}
                </div>
              ) : scheduleLoadError ? (
                <div className="rounded-2xl bg-secondary/50 px-4 py-6 text-center">
                  <p className="text-sm text-red-500">{scheduleLoadError}</p>
                  <button
                    type="button"
                    onClick={() => void loadDashboard()}
                    className="mt-2 cursor-pointer text-xs font-semibold text-primary hover:underline"
                  >
                    Retry
                  </button>
                </div>
              ) : scheduleGroups.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl bg-secondary/50 px-4 py-6 text-center">
                  <span className="grid h-10 w-10 place-content-center rounded-xl bg-surface text-foreground/40 shadow-sm">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </span>
                  <p className="mt-3 text-sm font-semibold text-foreground/80">No interviews scheduled</p>
                  <button
                    type="button"
                    onClick={() => openScheduleModal()}
                    className="mt-1 cursor-pointer text-xs font-medium text-primary hover:underline"
                  >
                    Schedule interview
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {scheduleGroups.map((group) => (
                    <div key={group.label}>
                      <p className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-foreground/35">
                        {group.label}
                      </p>
                      <ul className="space-y-2">
                        {group.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center gap-3 rounded-xl bg-secondary/50 px-3 py-2.5 transition hover:bg-primary/5"
                          >
                            <span className="w-14 shrink-0 font-mono text-[11px] text-foreground/50">
                              {formatInterviewTime(item.startTime, item.timezone)}
                            </span>
                            <span className="h-8 w-[3px] shrink-0 rounded-full bg-primary" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13px] font-bold text-foreground">{item.topic}</p>
                              <p className="text-[11px] text-foreground/45">
                                {item.durationMinutes} min ·{" "}
                                <Link
                                  href={item.candidateJoinPath}
                                  target="_blank"
                                  className="font-medium text-primary hover:underline"
                                >
                                  Open lobby
                                </Link>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setUpdateError(null);
                                setEditingInterview(item);
                              }}
                              aria-label={`Edit interview: ${item.topic}`}
                              className="grid h-7 w-7 shrink-0 cursor-pointer place-content-center rounded-full text-foreground/40 transition hover:bg-surface hover:text-primary"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        );
      case "agent-status":
        return (
          <section className="h-full rounded-[20px] bg-[#e4e6ea] p-4 dark:bg-muted">
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#344054] dark:text-foreground/70">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Agent engine status
            </div>
            <div className="flex flex-col gap-1.5 rounded-xl bg-[#9a9ea6] p-3 font-mono text-[11px] leading-snug text-white dark:bg-black/40">
              {agentLogs.map((log) => (
                <p key={`${log.time}-${log.message}`} className="truncate">
                  <span className="text-white/75">[{log.time}]</span> {log.message}
                </p>
              ))}
            </div>
          </section>
        );
      case "boost-roles":
        return (
          <section className="relative h-full overflow-hidden rounded-[20px] bg-[#8b5cf6] p-5 text-white">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl"
            />
            <div className="relative">
              <h3 className="text-lg font-bold leading-snug">Boost Active Roles</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-white/85">
                Leverage our autonomous sourcing agent to find 20+ candidates in minutes.
              </p>
              <Link
                href={canManageJobs ? "/dashboard/jobs/new" : "/dashboard/jobs"}
                className="mt-4 flex h-10 w-full items-center justify-center rounded-full bg-white text-sm font-semibold text-[#7c3aed] transition hover:bg-white/90 active:scale-[0.98]"
              >
                {canManageJobs ? "Enable Auto-Source" : "View roles"}
              </Link>
            </div>
          </section>
        );
      case "pipeline-funnel": {
        const funnel = stageFunnel;
        const maxCount = funnel ? Math.max(1, ...PRIMARY_PIPELINE_STAGES.map((s) => funnel[s.key])) : 1;
        const hasActivity = funnel ? PRIMARY_PIPELINE_STAGES.some((s) => funnel[s.key] > 0) : false;

        return (
          <Card className="px-5 py-5 sm:px-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold tracking-tight text-foreground">Hiring Funnel</h2>
              <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-foreground/60">
                All open roles
              </span>
            </div>
            {!canManageApps && !canManageJobs ? (
              <EmptyState title="Jobs or applications permission required." />
            ) : isLoading ? (
              <div className="space-y-3">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-3 animate-pulse rounded-full bg-secondary/70" />
                ))}
              </div>
            ) : !hasActivity ? (
              <EmptyState title="No pipeline activity yet." />
            ) : (
              <div className="space-y-2.5">
                {PRIMARY_PIPELINE_STAGES.map((stage, index) => {
                  const count = funnel?.[stage.key] ?? 0;
                  const widthPct = count > 0 ? Math.max(3, Math.round((count / maxCount) * 100)) : 0;
                  const prevCount =
                    index > 0 ? funnel?.[PRIMARY_PIPELINE_STAGES[index - 1].key] ?? 0 : null;
                  const conversion =
                    prevCount && prevCount > 0 ? Math.round((count / prevCount) * 100) : null;
                  return (
                    <div key={stage.key} className="grid grid-cols-[84px_1fr_28px_44px] items-center gap-3">
                      <span className="truncate text-xs font-medium text-foreground/85">{stage.label}</span>
                      <div className="h-2.5 overflow-hidden rounded-full bg-secondary">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${STAGE_BAR[stage.key] ?? "bg-primary"}`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                      <span className="text-right text-xs font-bold tabular-nums text-foreground">{count}</span>
                      <span className="text-right text-[11px] font-medium text-foreground/40">
                        {conversion != null ? `${conversion}%` : "—"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        );
      }
      case "stale-candidates":
        return (
          <Card className="flex flex-col p-5">
            <CardLabel
              action={
                canManageApps && (
                  <Link href="/dashboard/applications" className={LABEL_LINK}>
                    Review all
                  </Link>
                )
              }
            >
              Needs follow-up
            </CardLabel>
            <div className="mt-4 flex flex-1 flex-col gap-2">
              {!canManageApps ? (
                <EmptyState title="Applications permission required." />
              ) : isLoading ? (
                [0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-secondary/60" />)
              ) : staleCandidates.length === 0 ? (
                <EmptyState title="All caught up" body="No candidates are waiting on a response." />
              ) : (
                staleCandidates.map((c) => (
                  <Link
                    key={c.id}
                    href={`/dashboard/candidates/${c.id}`}
                    className="flex items-center gap-3 rounded-xl bg-secondary/50 px-3 py-2.5 transition hover:bg-primary/5"
                  >
                    <span className={`grid h-8 w-8 shrink-0 place-content-center rounded-full text-[11px] font-bold ${c.avatarColor}`}>
                      {c.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-foreground">{c.name}</p>
                      <p className="truncate text-[11px] text-foreground/45">
                        {c.jobTitle} · {c.status === "applied" ? "Applied" : "Screening"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-surface px-2.5 py-1 text-xs font-bold tabular-nums text-foreground shadow-sm">
                      {c.daysWaiting}d
                    </span>
                  </Link>
                ))
              )}
            </div>
            <p className="mt-4 text-[11px] text-foreground/40">
              Candidates awaiting feedback longer than policy thresholds.
            </p>
          </Card>
        );
      case "top-jobs":
        return (
          <Card className="flex flex-col p-5">
            <CardLabel
              action={
                canManageJobs && (
                  <Link href="/dashboard/jobs" className={LABEL_LINK}>
                    View all
                  </Link>
                )
              }
            >
              Top performing jobs
            </CardLabel>
            <div className="mt-4 flex flex-1 flex-col gap-2">
              {!canManageJobs && !canManageApps ? (
                <EmptyState title="Jobs permission required." />
              ) : isLoading ? (
                [0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-secondary/60" />)
              ) : topJobs.length === 0 ? (
                <EmptyState title="No applicants yet" body="Rankings appear once candidates start applying." />
              ) : (
                topJobs.map((job, index) => (
                  <Link
                    key={job.id}
                    href={`/dashboard/jobs/${job.id}`}
                    className="flex items-center gap-3 rounded-xl bg-secondary/50 px-3 py-2.5 transition hover:bg-primary/5"
                  >
                    <span className="w-5 shrink-0 text-center text-xs font-bold text-foreground/80">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-foreground">{job.title}</p>
                      <p className="text-[11px] text-foreground/45">{job.hired} hired</p>
                    </div>
                    <span className="shrink-0 text-right">
                      <span className="block text-sm font-bold tabular-nums text-foreground">{job.applicants}</span>
                      <span className="block text-[9px] font-semibold uppercase tracking-[0.08em] text-foreground/35">
                        Applicants
                      </span>
                    </span>
                  </Link>
                ))
              )}
            </div>
            <p className="mt-4 text-[11px] text-foreground/40">Based on active candidate throughput.</p>
          </Card>
        );
      case "trending-tags":
        return (
          <Card className="p-5">
            <h2 className="text-sm font-bold text-foreground">Trending Skills</h2>
            <div className="mt-4">
              {!canManageApps ? (
                <p className="py-4 text-center text-xs text-foreground/40">Applications permission required.</p>
              ) : isLoading ? (
                <div className="flex flex-wrap gap-1.5">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-7 w-16 animate-pulse rounded-lg bg-secondary/70" />
                  ))}
                </div>
              ) : trendingTags.length === 0 ? (
                <p className="py-4 text-center text-xs text-foreground/40">Tags will appear as candidates apply.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {trendingTags.map((t) => (
                    <span
                      key={t.tag}
                      className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11.5px] font-medium text-foreground/80"
                    >
                      {t.tag}
                      <span className="text-foreground/35">{t.count}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Card>
        );
      case "team-snapshot":
        return (
          <Card className="flex flex-col p-5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-foreground/40">Team snapshot</p>
            {!canManageTeam ? (
              <p className="mt-3 text-xs text-foreground/40">Team permission required.</p>
            ) : (
              <>
                <p className="mt-3 text-[28px] font-bold leading-none tabular-nums tracking-tight text-foreground">
                  {isLoading ? (
                    <span className="inline-block h-7 w-12 animate-pulse rounded bg-secondary" />
                  ) : (
                    (teamSnapshot?.total ?? 0)
                  )}
                </p>
                <p className="mt-1.5 text-xs font-medium text-foreground/50">
                  {teamSnapshot && teamSnapshot.pendingInvites > 0
                    ? `${teamSnapshot.pendingInvites} invite${teamSnapshot.pendingInvites === 1 ? "" : "s"} pending`
                    : "Active teammates"}
                </p>
                <Link
                  href="/dashboard/team"
                  className="mt-3 inline-flex items-center gap-1 self-start text-xs font-semibold text-primary hover:underline"
                >
                  Manage team
                </Link>
              </>
            )}
          </Card>
        );
      case "my-todos":
        return <MyTodosWidget userId={user?.id} />;
      case "quick-actions": {
        type QuickAction =
          | { label: string; href: string; onClick?: undefined; show: boolean; icon: ReactNode }
          | { label: string; href?: undefined; onClick: () => void; show: boolean; icon: ReactNode };

        const actions: QuickAction[] = [
          {
            label: "Post a role",
            href: "/dashboard/jobs/new",
            show: canManageJobs,
            icon: (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            ),
          },
          {
            label: "Add meeting",
            onClick: () => openScheduleModal(),
            show: canManageApps,
            icon: (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2zm7-7v4m-2-2h4" />
              </svg>
            ),
          },
          {
            label: "Review pipeline",
            href: "/dashboard/applications",
            show: canManageApps,
            icon: (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            ),
          },
          {
            label: "Invite teammate",
            href: "/dashboard/team",
            show: canManageTeam,
            icon: (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3M13.5 6.75a3 3 0 11-6 0 3 3 0 016 0zM3 20.25a6.75 6.75 0 0113.5 0v.01H3v-.01z" />
              </svg>
            ),
          },
          {
            label: "View analytics",
            href: "/dashboard/analytics",
            show: canManageApps || canManageJobs,
            icon: (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            ),
          },
        ].filter((action) => action.show);

        return (
          <Card className="p-5">
            <CardLabel>Quick actions</CardLabel>
            {actions.length === 0 ? (
              <p className="mt-3 text-xs text-foreground/40">No quick actions available for your role.</p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2">
                {actions.map((action) => {
                  const content = (
                    <>
                      <span className="grid h-7 w-7 place-content-center rounded-lg bg-surface text-foreground/55">
                        {action.icon}
                      </span>
                      <span className="text-xs font-semibold text-foreground/75">{action.label}</span>
                    </>
                  );
                  const className =
                    "flex cursor-pointer flex-col items-start gap-2 rounded-xl bg-secondary/50 px-3 py-2.5 text-left transition hover:bg-primary/5";

                  return action.href !== undefined ? (
                    <Link key={action.label} href={action.href} className={className}>
                      {content}
                    </Link>
                  ) : (
                    <button key={action.label} type="button" onClick={action.onClick} className={className}>
                      {content}
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        );
      }
      default:
        return null;
    }
  };

  const pendingReview = stats?.pendingAudit ?? 0;

  return (
    <main className="animate-fade-up space-y-4">
      {/* Welcome */}
      <section className="flex flex-wrap items-start justify-between gap-4 rounded-[20px] border border-border/60 bg-surface px-6 py-6 sm:px-7">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            {getGreeting()}, {firstName}{" "}
            <span className="inline-block origin-[70%_70%] animate-[home-wave_2.4s_ease-in-out_infinite]">👋</span>
          </h1>
          <p className="mt-1 text-sm font-medium text-foreground/60">
            Here&apos;s what&apos;s happening with your hiring today.
          </p>
          <p className="mt-0.5 text-xs text-foreground/40">
            {formatToday()}
            {tenant?.name ? ` · ${tenant.name}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {editing ? (
            <>
              <button
                type="button"
                onClick={resetLayout}
                className={`${PILL} h-9 bg-secondary px-4 hover:bg-muted`}
              >
                Reset layout
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className={`${PILL} h-9 bg-primary px-4 text-primary-foreground hover:opacity-90`}
              >
                Done
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={`${PILL} h-9 px-3.5 text-foreground/55 hover:bg-secondary hover:text-foreground`}
              title="Rearrange, hide or add dashboard widgets"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h7" />
              </svg>
              Customize
            </button>
          )}
          {canManageApps && (
            <Link
              href="/dashboard/applications"
              className="relative inline-flex h-9 items-center rounded-full bg-foreground px-4 text-xs font-semibold text-background transition hover:bg-primary hover:text-primary-foreground active:scale-95"
            >
              Review candidate
              {pendingReview > 0 && (
                <span className="absolute -right-1.5 -top-2 grid h-[18px] min-w-[18px] place-content-center rounded-full border-[1.5px] border-foreground bg-surface px-1 text-[10px] font-bold text-foreground">
                  {pendingReview}
                </span>
              )}
            </Link>
          )}
        </div>
      </section>

      {createError && <p className="alert-error rounded-xl px-4 py-3 text-sm">{createError}</p>}

      {updateError && <p className="alert-error rounded-xl px-4 py-3 text-sm">{updateError}</p>}

      {lastCreatedLink && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
          <p>Interview scheduled{copied ? " — link copied" : ""}.</p>
          <Link href={lastCreatedLink} className="font-medium underline-offset-2 hover:underline" target="_blank">
            View lobby
          </Link>
        </div>
      )}

      {/* Widget grid */}
      <DndContext sensors={dndSensors} collisionDetection={closestCenter} onDragEnd={handleWidgetDragEnd}>
        <SortableContext items={visibleOrder} strategy={rectSortingStrategy}>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-12">
            {visibleOrder.map((id) => (
              <DashboardWidgetFrame
                key={id}
                id={id}
                title={WIDGET_REGISTRY[id].title}
                span={WIDGET_REGISTRY[id].span}
                editing={editing}
                onRemove={() => hideWidget(id)}
              >
                {renderWidget(id)}
              </DashboardWidgetFrame>
            ))}
          </section>
        </SortableContext>
      </DndContext>

      {editing && <WidgetLibraryTray hiddenWidgets={hiddenWidgets} onAdd={showWidget} />}

      <ScheduleInterviewModal
        open={scheduleOpen}
        onClose={() => {
          if (!creating) {
            setScheduleOpen(false);
            setCreateError(null);
          }
        }}
        onSubmit={handleCreateInterview}
        isSubmitting={creating}
        submitError={createError}
        defaultTopic=""
      />

      <ScheduleInterviewModal
        open={editingInterview !== null}
        onClose={() => {
          if (!updatingInterview) {
            setEditingInterview(null);
            setUpdateError(null);
          }
        }}
        onSubmit={handleUpdateInterview}
        isSubmitting={updatingInterview}
        submitError={updateError}
        mode="edit"
        initialData={editingFormData}
      />

      <PastMeetingsModal open={pastMeetingsOpen} onClose={() => setPastMeetingsOpen(false)} />
    </main>
  );
}

/* ── Building blocks ─────────────────────────────────────────────── */

const PILL =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-foreground/75 transition active:scale-95";

const FIELD =
  "h-8 rounded-lg border border-border bg-surface px-3 text-xs text-foreground outline-none focus:border-primary/40";

const LABEL_LINK =
  "cursor-pointer text-[10.5px] font-semibold uppercase tracking-[0.08em] text-foreground/40 transition hover:text-primary";

const STAGE_BAR: Partial<Record<PipelineStage, string>> = {
  applied: "bg-foreground/25",
  screening: "bg-[#f97066]",
  interview: "bg-primary",
  offered: "bg-primary/70",
  hired: "bg-emerald-500",
};

function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <section className={`h-full rounded-[20px] border border-border/60 bg-surface ${className}`}>{children}</section>
  );
}

function CardLabel({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground/70">{children}</h2>
      {action}
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 text-center">
      <p className="text-sm font-medium text-foreground/65">{title}</p>
      {body && <p className="mt-1 text-xs text-foreground/40">{body}</p>}
    </div>
  );
}

type KpiTone = "success" | "primary" | "muted" | "plain";

const KPI_CHIP: Record<KpiTone, string> = {
  success: "rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  primary: "rounded-md bg-primary/10 px-2 py-0.5 text-primary",
  muted: "rounded-md bg-secondary px-2 py-0.5 text-foreground/60",
  plain: "text-foreground/50",
};

const KPI_DOT: Record<KpiTone, string> = {
  success: "bg-emerald-500",
  primary: "bg-primary",
  muted: "bg-foreground/30",
  plain: "bg-amber-500",
};

function KpiCard({
  label,
  value,
  unit,
  chip,
  tone,
  href,
  onClick,
  loading,
}: {
  label: string;
  value?: number;
  unit?: string;
  chip: string;
  tone: KpiTone;
  href?: string;
  onClick?: () => void;
  loading?: boolean;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-foreground/45">{label}</p>
        <span className={`h-2 w-2 shrink-0 rounded-full ${KPI_DOT[tone]}`} />
      </div>
      <p className="mt-3 flex items-baseline gap-1.5 text-[32px] font-bold leading-none tracking-tight tabular-nums text-foreground">
        {loading ? (
          <span className="inline-block h-8 w-14 animate-pulse rounded bg-secondary" />
        ) : (
          <>
            <AnimatedNumber value={value} />
            {unit && typeof value === "number" && (
              <span className="text-sm font-semibold tracking-normal text-foreground/45">{unit}</span>
            )}
          </>
        )}
      </p>
      <span className={`mt-4 self-start text-[11px] font-medium ${KPI_CHIP[tone]}`}>{chip}</span>
    </>
  );

  const className =
    "flex h-full flex-col rounded-[20px] border border-border/60 bg-surface p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_12px_28px_-16px_rgba(var(--primary-shadow),0.4)]";

  if (href) {
    return (
      <Link href={href} className={className}>
        {body}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${className} w-full cursor-pointer`}>
        {body}
      </button>
    );
  }

  return <div className={className}>{body}</div>;
}

function FeedRow({ item }: { item: FeedItem }) {
  const badgeStyles: Record<NonNullable<FeedItem["badge"]>, string> = {
    "AI+": "bg-primary text-primary-foreground",
    NEW: "bg-emerald-500 text-white",
    PRO: "bg-amber-500 text-white",
  };
  const high = item.matchScore != null && item.matchScore >= 70;
  const href = `/dashboard/candidates/${item.id}`;

  return (
    <div className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-secondary/50 sm:gap-4">
      <Link href={href} className="relative shrink-0">
        <span className={`grid h-10 w-10 place-content-center rounded-full text-xs font-bold ${item.avatarColor}`}>
          {item.initials}
        </span>
        {item.badge && (
          <span
            className={`absolute -bottom-1 -right-1 rounded px-1 py-px text-[8px] font-bold leading-none ${badgeStyles[item.badge]}`}
          >
            {item.badge}
          </span>
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <Link href={href} className="block truncate text-sm font-bold text-foreground transition hover:text-primary">
          {item.name}
        </Link>
        <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-foreground/50">
          <span className="truncate">
            {item.jobTitle}
            {item.appliedAgo ? " — Applied" : ""}
          </span>
          {item.appliedAgo && (
            <span className="shrink-0 rounded px-1.5 text-[10px] ring-1 ring-border">{item.appliedAgo}</span>
          )}
        </p>
        {item.tags.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {item.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-border/70 px-2 py-0.5 text-[10.5px] font-medium text-foreground/60"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="hidden w-[78px] shrink-0 text-right sm:block">
        {item.matchScore != null ? (
          <>
            <p className={`text-base font-bold tabular-nums ${high ? "text-primary" : "text-foreground/35"}`}>
              {item.matchScore}%
            </p>
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.08em] text-foreground/35">Match score</p>
          </>
        ) : (
          <p className="text-xs text-foreground/35">Unscored</p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Link
          href={href}
          className="rounded-full bg-foreground px-3.5 py-1.5 text-[11px] font-semibold text-background transition hover:bg-primary hover:text-primary-foreground active:scale-95"
        >
          Details
        </Link>
        {item.resumeUrl ? (
          <a
            href={item.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-full border border-border px-3.5 py-1.5 text-[11px] font-semibold text-foreground/75 transition hover:border-primary/40 hover:text-primary active:scale-95 sm:inline-block"
          >
            Resume
          </a>
        ) : (
          <span className="hidden cursor-not-allowed rounded-full border border-border/60 px-3.5 py-1.5 text-[11px] font-semibold text-foreground/30 sm:inline-block">
            Resume
          </span>
        )}
      </div>
    </div>
  );
}
