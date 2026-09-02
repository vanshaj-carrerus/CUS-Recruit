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
import { WIDGET_REGISTRY, widgetIcon } from "@/components/dashboard/dashboard-widget-registry";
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
    const duration = 600;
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

  const renderWidget = (id: DashboardWidgetId): ReactNode => {
    switch (id) {
      case "kpi-jobs":
        return (
          <KpiCard
            label="Total Active Jobs"
            value={stats?.openJobs}
            hint={
              typeof stats?.jobsThisWeek === "number" && stats.jobsThisWeek > 0
                ? `+${stats.jobsThisWeek} this week`
                : "Published roles"
            }
            hintTone="success"
            href={canManageJobs ? "/dashboard/jobs" : undefined}
            loading={isLoading}
            icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            }
          />
        );
      case "kpi-applications":
        return (
          <KpiCard
            label="Active Applications"
            value={stats?.activeApplications}
            hint={
              typeof stats?.pendingAudit === "number"
                ? `${stats.pendingAudit} pending AI audit`
                : "In pipeline"
            }
            hintTone="primary"
            href={canManageApps ? "/dashboard/applications" : undefined}
            loading={isLoading}
            icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
          />
        );
      case "kpi-interviews":
        return (
          <KpiCard
            label="Upcoming Interviews"
            value={stats?.interviewsNext48h}
            hint="Next 48h"
            hintTone="muted"
            loading={isLoading}
            onClick={canManageApps ? () => openScheduleModal() : undefined}
            icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            }
          />
        );
      case "kpi-time-to-hire":
        return (
          <KpiCard
            label="Avg Time-To-Hire"
            valueDisplay={
              stats?.avgTimeToHireDays != null ? `${stats.avgTimeToHireDays} days` : "—"
            }
            hint="(Benchmark: 22)"
            hintTone="muted"
            href={canManageApps || canManageJobs ? "/dashboard/analytics" : undefined}
            loading={isLoading}
            icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
        );
      case "application-feed":
        return (
          <section className="h-full overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <h2 className="text-base font-semibold text-foreground">Application Feed</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSortMode((m) => (m === "match" ? "recent" : "match"))
                  }
                  className="rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground/70 transition hover:border-primary/40 hover:text-foreground"
                >
                  Sort: {sortMode === "match" ? "High Match" : "Recent"}
                </button>
                <button
                  type="button"
                  onClick={() => setFeedFilterOpen((open) => !open)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    feedFilterOpen || feedFiltersActive
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border bg-secondary text-foreground/70 hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  Filter{feedFiltersActive ? " · On" : ""}
                </button>
              </div>
            </div>

            {feedFilterOpen && canManageApps ? (
              <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/20 px-5 py-3">
                <input
                  type="search"
                  value={feedSearch}
                  onChange={(e) => setFeedSearch(e.target.value)}
                  placeholder="Search candidates…"
                  className="w-44 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground outline-none focus:border-primary/40"
                />
                <select
                  value={feedJobFilter}
                  onChange={(e) => setFeedJobFilter(e.target.value)}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground outline-none focus:border-primary/40"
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
                  onChange={(e) =>
                    setFeedStatusFilter(e.target.value as PipelineStage | "all")
                  }
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground outline-none focus:border-primary/40"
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
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Clear
                  </button>
                ) : null}
              </div>
            ) : null}

            <div className="divide-y divide-border">
              {!canManageApps ? (
                <div className="px-5 py-10 text-center text-sm text-foreground/45">
                  Applications permission required to view the feed.
                </div>
              ) : isLoading || feedLoading ? (
                <div className="space-y-3 p-5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-20 animate-pulse rounded-xl bg-muted/60" />
                  ))}
                </div>
              ) : feed.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <p className="text-sm font-medium text-foreground/70">
                    {feedFiltersActive ? "No matching applications" : "No applications yet"}
                  </p>
                  <p className="mt-1 text-xs text-foreground/40">
                    {feedFiltersActive
                      ? "Try adjusting your filters."
                      : "New candidates will appear here as they apply."}
                  </p>
                </div>
              ) : (
                feed.map((item) => <FeedRow key={item.id} item={item} />)
              )}
            </div>
          </section>
        );
      case "daily-schedule":
        return (
          <section className="h-full rounded-2xl border border-border bg-surface">
            <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
              <h2 className="text-base font-semibold text-foreground">Daily Schedule</h2>
              {canManageApps && (
                <div className="flex shrink-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPastMeetingsOpen(true)}
                    className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/45 transition hover:text-primary"
                  >
                    Past 30 days
                  </button>
                  <button
                    type="button"
                    onClick={() => openScheduleModal()}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary transition hover:opacity-80"
                  >
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    Add meeting
                  </button>
                </div>
              )}
            </div>

            <div className="px-5 py-4">
              {!canManageApps ? (
                <p className="py-6 text-center text-xs text-foreground/40">
                  Applications permission required.
                </p>
              ) : isLoading ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-12 animate-pulse rounded-lg bg-muted/60" />
                  ))}
                </div>
              ) : scheduleLoadError ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-red-500">{scheduleLoadError}</p>
                  <button
                    type="button"
                    onClick={() => void loadDashboard()}
                    className="mt-3 text-xs font-medium text-primary hover:underline"
                  >
                    Retry
                  </button>
                </div>
              ) : scheduleGroups.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-foreground/60">No interviews scheduled</p>
                  <button
                    type="button"
                    onClick={() => openScheduleModal()}
                    className="mt-3 text-xs font-medium text-primary hover:underline"
                  >
                    Schedule interview
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {scheduleGroups.map((group) => (
                    <div key={group.label}>
                      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/35">
                        {group.label}
                      </p>
                      <ul className="space-y-3">
                        {group.items.map((item) => (
                          <li key={item.id} className="group flex gap-3">
                            <div className="w-16 shrink-0 pt-0.5 text-right text-xs font-medium tabular-nums text-foreground/45">
                              {formatInterviewTime(item.startTime, item.timezone)}
                            </div>
                            <div className="min-w-0 flex-1 border-l border-border pl-3">
                              <div className="flex items-start justify-between gap-2">
                                <p className="truncate text-sm font-medium text-foreground">
                                  Interview: {item.topic}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setUpdateError(null);
                                    setEditingInterview(item);
                                  }}
                                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-muted/40 px-2 py-1 text-[11px] font-semibold text-foreground/70 transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                                  aria-label={`Edit interview: ${item.topic}`}
                                >
                                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                  Edit
                                </button>
                              </div>
                              <p className="mt-0.5 text-xs text-foreground/40">
                                {item.durationMinutes} min · Zoom lobby
                              </p>
                              <div className="mt-2 flex items-center gap-1">
                                <span className="grid h-6 w-6 place-content-center rounded-full bg-primary/25 text-[9px] font-bold text-primary ring-2 ring-surface">
                                  {(user?.name ?? "Y").slice(0, 1)}
                                </span>
                                <Link
                                  href={item.candidateJoinPath}
                                  target="_blank"
                                  className="ml-1 text-[11px] font-medium text-primary hover:underline"
                                >
                                  Open lobby
                                </Link>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      case "agent-status":
        return (
          <section className="relative h-full overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/80">
                Agent Engine Status
              </h2>
            </div>
            <div className="relative px-5 py-4 font-mono text-[12px] leading-relaxed">
              {agentLogs.map((log) => (
                <p key={`${log.time}-${log.message}`} className="text-foreground/70">
                  <span className="text-success">[{log.time}]</span> {log.message}
                </p>
              ))}
              <div
                aria-hidden
                className="pointer-events-none absolute bottom-3 right-4 opacity-[0.12]"
              >
                <svg className="h-16 w-16 text-primary" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 3a1 1 0 00-1 1v1H6a2 2 0 00-2 2v1H3a1 1 0 100 2h1v2H3a1 1 0 100 2h1v2H3a1 1 0 100 2h1v1a2 2 0 002 2h2v1a1 1 0 102 0v-1h2v1a1 1 0 102 0v-1h2a2 2 0 002-2v-1h1a1 1 0 100-2h-1v-2h1a1 1 0 100-2h-1V9h1a1 1 0 100-2h-1V6a2 2 0 00-2-2h-2V3a1 1 0 10-2 0v1h-2V3a1 1 0 00-1-1zm1 5h4a1 1 0 011 1v6a1 1 0 01-1 1h-4a1 1 0 01-1-1V9a1 1 0 011-1z" />
                </svg>
              </div>
            </div>
          </section>
        );
      case "boost-roles":
        return (
          <section className="relative h-full overflow-hidden rounded-2xl bg-primary p-5 text-primary-foreground shadow-[0_16px_40px_-16px_rgba(var(--primary-shadow),0.65)]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.35), transparent 40%), radial-gradient(circle at 80% 80%, rgba(0,0,0,0.25), transparent 45%), linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.08) 40%, rgba(255,255,255,0.08) 41%, transparent 41%)",
              }}
            />
            <div className="relative">
              <div className="mb-3 grid h-9 w-9 place-content-center rounded-lg bg-primary-foreground/15">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold leading-snug">Boost Active Roles</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-primary-foreground/80">
                Leverage our autonomous sourcing agent to find 20+ candidates in minutes.
              </p>
              {canManageJobs ? (
                <Link
                  href="/dashboard/jobs/new"
                  className="mt-4 inline-flex rounded-xl bg-primary-foreground/15 px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-foreground/25"
                >
                  Enable Auto-Source
                </Link>
              ) : (
                <Link
                  href="/dashboard/jobs"
                  className="mt-4 inline-flex rounded-xl bg-primary-foreground/15 px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-foreground/25"
                >
                  View roles
                </Link>
              )}
            </div>
          </section>
        );
      case "pipeline-funnel": {
        const funnel = stageFunnel;
        const maxCount = funnel
          ? Math.max(1, ...PRIMARY_PIPELINE_STAGES.map((s) => funnel[s.key]))
          : 1;
        const hasActivity = funnel
          ? PRIMARY_PIPELINE_STAGES.some((s) => funnel[s.key] > 0)
          : false;

        return (
          <section className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">Hiring Funnel</h2>
              <span className="text-xs text-foreground/40">All open roles</span>
            </div>
            {!canManageApps && !canManageJobs ? (
              <p className="py-8 text-center text-sm text-foreground/40">
                Jobs or applications permission required.
              </p>
            ) : isLoading ? (
              <div className="space-y-3">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-6 animate-pulse rounded-full bg-muted/60" />
                ))}
              </div>
            ) : !hasActivity ? (
              <p className="py-8 text-center text-sm text-foreground/40">
                No pipeline activity yet.
              </p>
            ) : (
              <div className="space-y-3">
                {PRIMARY_PIPELINE_STAGES.map((stage, index) => {
                  const count = funnel?.[stage.key] ?? 0;
                  const widthPct = Math.max(3, Math.round((count / maxCount) * 100));
                  const prevCount =
                    index > 0 ? funnel?.[PRIMARY_PIPELINE_STAGES[index - 1].key] ?? 0 : null;
                  const conversion =
                    prevCount && prevCount > 0 ? Math.round((count / prevCount) * 100) : null;
                  return (
                    <div key={stage.key} className="flex items-center gap-3">
                      <span className="w-20 shrink-0 text-xs font-medium text-foreground/50">
                        {stage.label}
                      </span>
                      <div className="h-6 flex-1 overflow-hidden rounded-full bg-muted/50">
                        <div
                          className="h-full rounded-full bg-primary/70 transition-all duration-500"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                      <span className="w-8 shrink-0 text-right text-sm font-semibold tabular-nums text-foreground">
                        {count}
                      </span>
                      <span className="w-12 shrink-0 text-right text-[11px] font-medium text-foreground/35">
                        {conversion != null ? `${conversion}%` : "—"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      }
      case "stale-candidates":
        return (
          <section className="h-full overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="text-base font-semibold text-foreground">Needs Follow-Up</h2>
              {canManageApps && (
                <Link
                  href="/dashboard/applications"
                  className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary transition hover:opacity-80"
                >
                  Review all
                </Link>
              )}
            </div>
            <div className="divide-y divide-border">
              {!canManageApps ? (
                <div className="px-5 py-10 text-center text-sm text-foreground/45">
                  Applications permission required.
                </div>
              ) : isLoading ? (
                <div className="space-y-3 p-5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-14 animate-pulse rounded-xl bg-muted/60" />
                  ))}
                </div>
              ) : staleCandidates.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <p className="text-sm font-medium text-foreground/70">All caught up</p>
                  <p className="mt-1 text-xs text-foreground/40">
                    No candidates are waiting on a response.
                  </p>
                </div>
              ) : (
                staleCandidates.map((c) => (
                  <Link
                    key={c.id}
                    href={`/dashboard/candidates/${c.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-muted/50"
                  >
                    <span
                      className={`grid h-9 w-9 shrink-0 place-content-center rounded-full text-[11px] font-bold ${c.avatarColor}`}
                    >
                      {c.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{c.name}</p>
                      <p className="truncate text-xs text-foreground/40">
                        {c.jobTitle} · {c.status === "applied" ? "Applied" : "Screening"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-500">
                      {c.daysWaiting}d
                    </span>
                  </Link>
                ))
              )}
            </div>
          </section>
        );
      case "top-jobs":
        return (
          <section className="h-full overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="text-base font-semibold text-foreground">Top Performing Jobs</h2>
              {canManageJobs && (
                <Link
                  href="/dashboard/jobs"
                  className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary transition hover:opacity-80"
                >
                  View all
                </Link>
              )}
            </div>
            <div className="divide-y divide-border">
              {!canManageJobs && !canManageApps ? (
                <div className="px-5 py-10 text-center text-sm text-foreground/45">
                  Jobs permission required.
                </div>
              ) : isLoading ? (
                <div className="space-y-3 p-5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-14 animate-pulse rounded-xl bg-muted/60" />
                  ))}
                </div>
              ) : topJobs.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <p className="text-sm font-medium text-foreground/70">No applicants yet</p>
                  <p className="mt-1 text-xs text-foreground/40">
                    Rankings appear once candidates start applying.
                  </p>
                </div>
              ) : (
                topJobs.map((job, index) => (
                  <Link
                    key={job.id}
                    href={`/dashboard/jobs/${job.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-muted/50"
                  >
                    <span className="grid h-7 w-7 shrink-0 place-content-center rounded-full bg-secondary text-xs font-bold text-foreground/50">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{job.title}</p>
                      <p className="text-xs text-foreground/40">{job.hired} hired</p>
                    </div>
                    <span className="shrink-0 text-right">
                      <span className="block text-base font-semibold tabular-nums text-foreground">
                        {job.applicants}
                      </span>
                      <span className="block text-[10px] uppercase tracking-wide text-foreground/35">
                        Applicants
                      </span>
                    </span>
                  </Link>
                ))
              )}
            </div>
          </section>
        );
      case "trending-tags":
        return (
          <section className="h-full rounded-2xl border border-border bg-surface">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-base font-semibold text-foreground">Trending Skills</h2>
            </div>
            <div className="px-5 py-5">
              {!canManageApps ? (
                <p className="py-6 text-center text-xs text-foreground/40">
                  Applications permission required.
                </p>
              ) : isLoading ? (
                <div className="flex flex-wrap gap-2">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-7 w-20 animate-pulse rounded-full bg-muted/60" />
                  ))}
                </div>
              ) : trendingTags.length === 0 ? (
                <p className="py-6 text-center text-xs text-foreground/40">
                  Tags will appear as candidates apply.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {trendingTags.map((t, index) => (
                    <span
                      key={t.tag}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        index < 2
                          ? "bg-primary/15 text-primary"
                          : "bg-secondary text-foreground/60"
                      }`}
                    >
                      {t.tag} <span className="ml-1 opacity-60">{t.count}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      case "team-snapshot":
        return (
          <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-foreground/40">
                Team Snapshot
              </p>
              <span className="grid h-8 w-8 place-content-center rounded-lg bg-secondary text-foreground/50">
                {widgetIcon("team-snapshot")}
              </span>
            </div>
            {!canManageTeam ? (
              <p className="mt-3 text-xs text-foreground/40">Team permission required.</p>
            ) : (
              <>
                <p className="mt-3 text-[1.75rem] font-semibold tabular-nums tracking-tight text-foreground">
                  {isLoading ? (
                    <span className="inline-block h-8 w-14 animate-pulse rounded bg-muted" />
                  ) : (
                    (teamSnapshot?.total ?? 0)
                  )}
                </p>
                <p className="mt-1 text-xs font-medium text-foreground/45">
                  {teamSnapshot && teamSnapshot.pendingInvites > 0
                    ? `${teamSnapshot.pendingInvites} invite${teamSnapshot.pendingInvites === 1 ? "" : "s"} pending`
                    : "Active teammates"}
                </p>
                <Link
                  href="/dashboard/team"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Manage team →
                </Link>
              </>
            )}
          </div>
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
          <section className="h-full rounded-2xl border border-border bg-surface p-4">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.12em] text-foreground/40">
              Quick Actions
            </p>
            {actions.length === 0 ? (
              <p className="text-xs text-foreground/40">
                No quick actions available for your role.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {actions.map((action) => {
                  const content = (
                    <>
                      <span className="grid h-7 w-7 place-content-center rounded-lg bg-secondary text-foreground/50">
                        {action.icon}
                      </span>
                      <span className="text-xs font-medium text-foreground/75">{action.label}</span>
                    </>
                  );
                  const className =
                    "flex flex-col items-start gap-2 rounded-xl border border-border bg-secondary/60 px-3 py-2.5 text-left transition hover:border-primary/30 hover:bg-primary/5";

                  return action.href !== undefined ? (
                    <Link key={action.label} href={action.href} className={className}>
                      {content}
                    </Link>
                  ) : (
                    <button
                      key={action.label}
                      type="button"
                      onClick={action.onClick}
                      className={className}
                    >
                      {content}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        );
      }
      default:
        return null;
    }
  };

  return (
    <main className="animate-fade-up space-y-5">
      {/* Welcome hero */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-surface">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 0% 0%, rgba(var(--primary-shadow), 0.12), transparent 50%), radial-gradient(ellipse at 100% 100%, rgba(var(--primary-shadow), 0.06), transparent 50%)",
          }}
        />
        <div className="relative flex flex-wrap items-start justify-between gap-4 px-5 py-5 sm:px-6">
          <div className="flex min-w-0 items-start gap-4">
            <div className="min-w-0">
              {tenant?.name ? (
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary/80">
                  {tenant.name}
                </p>
              ) : (
                <p className="text-xs font-medium text-foreground/40">{formatToday()}</p>
              )}
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {getGreeting()}, {firstName} 👋
              </h1>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-foreground/50">
                {isLoading
                  ? "Loading your hiring overview…"
                  : stats && stats.pendingAudit > 0
                    ? `You have ${stats.pendingAudit} application${stats.pendingAudit === 1 ? "" : "s"} waiting for review. Let's make progress today.`
                    : stats && stats.interviewsNext48h > 0
                      ? `${stats.interviewsNext48h} interview${stats.interviewsNext48h === 1 ? "" : "s"} coming up in the next 48 hours — you're on track.`
                      : "Your hiring pipeline is looking good. Here's what's happening."}
              </p>
              {tenant?.name ? (
                <p className="mt-1 text-xs text-foreground/35">{formatToday()}</p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {canManageApps && (
              <Link
                href="/dashboard/applications"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3.5 py-2 text-xs font-semibold text-foreground/70 transition hover:border-primary/30 hover:text-primary"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Review pipeline
              </Link>
            )}
            {canManageApps && (
              <button
                type="button"
                onClick={() => openScheduleModal()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3.5 py-2 text-xs font-semibold text-foreground/70 transition hover:border-primary/30 hover:text-primary"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2zm7-7v4m-2-2h4" />
                </svg>
                Add meeting
              </button>
            )}
            {canManageJobs && (
              <Link
                href="/dashboard/jobs/new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-[0_4px_14px_-4px_rgba(var(--primary-shadow),0.5)] transition hover:opacity-95"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Post a role
              </Link>
            )}
          </div>
        </div>
      </section>

      {createError && (
        <p className="alert-error rounded-xl px-4 py-3 text-sm">{createError}</p>
      )}

      {updateError && (
        <p className="alert-error rounded-xl px-4 py-3 text-sm">{updateError}</p>
      )}

      {/* Needs attention strip */}
      {!isLoading && canManageApps && stats && (stats.pendingAudit > 0 || stats.interviewsNext48h > 0) && (
        <section className="grid gap-3 sm:grid-cols-2">
          {stats.pendingAudit > 0 && (
            <Link
              href="/dashboard/applications"
              className="group flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3.5 transition hover:border-amber-500/35"
            >
              <span className="grid h-9 w-9 shrink-0 place-content-center rounded-lg bg-amber-500/15 text-amber-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  {stats.pendingAudit} awaiting review
                </p>
                <p className="text-xs text-foreground/45 group-hover:text-primary">
                  Tap to review applications →
                </p>
              </div>
            </Link>
          )}
          {stats.interviewsNext48h > 0 && (
            <button
              type="button"
              onClick={() => openScheduleModal()}
              className="group flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3.5 text-left transition hover:border-primary/35"
            >
              <span className="grid h-9 w-9 shrink-0 place-content-center rounded-lg bg-primary/15 text-primary">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  {stats.interviewsNext48h} interview{stats.interviewsNext48h === 1 ? "" : "s"} soon
                </p>
                <p className="text-xs text-foreground/45 group-hover:text-primary">
                  View schedule or book another →
                </p>
              </div>
            </button>
          )}
        </section>
      )}

      {lastCreatedLink && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
          <p>Interview scheduled{copied ? " — link copied" : ""}.</p>
          <Link
            href={lastCreatedLink}
            className="font-medium underline-offset-2 hover:underline"
            target="_blank"
          >
            View lobby
          </Link>
        </div>
      )}

      {/* Dashboard customization toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/40">
          Your dashboard
        </h2>
        {editing ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetLayout}
              className="rounded-lg border border-border bg-secondary px-3.5 py-2 text-xs font-medium text-foreground/70 transition hover:border-primary/30 hover:text-foreground"
            >
              Reset layout
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-[0_4px_14px_-4px_rgba(var(--primary-shadow),0.5)] transition hover:opacity-95"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Done
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3.5 py-2 text-xs font-semibold text-foreground/70 transition hover:border-primary/30 hover:text-primary"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit dashboard
          </button>
        )}
      </div>

      {/* Widget grid */}
      <DndContext
        sensors={dndSensors}
        collisionDetection={closestCenter}
        onDragEnd={handleWidgetDragEnd}
      >
        <SortableContext items={visibleOrder} strategy={rectSortingStrategy}>
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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

      {editing && (
        <WidgetLibraryTray hiddenWidgets={hiddenWidgets} onAdd={showWidget} />
      )}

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

      <PastMeetingsModal
        open={pastMeetingsOpen}
        onClose={() => setPastMeetingsOpen(false)}
      />
    </main>
  );
}

function KpiCard({
  label,
  value,
  valueDisplay,
  hint,
  hintTone,
  icon,
  href,
  onClick,
  loading,
}: {
  label: string;
  value?: number;
  valueDisplay?: string;
  hint: string;
  hintTone: "success" | "primary" | "muted";
  icon: ReactNode;
  href?: string;
  onClick?: () => void;
  loading?: boolean;
}) {
  const hintClass =
    hintTone === "success"
      ? "text-success"
      : hintTone === "primary"
        ? "text-primary"
        : "text-foreground/40";

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-foreground/40">
          {label}
        </p>
        <span className="grid h-8 w-8 place-content-center rounded-lg bg-secondary text-foreground/50">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-[1.75rem] font-semibold tabular-nums tracking-tight text-foreground">
        {loading ? (
          <span className="inline-block h-8 w-14 animate-pulse rounded bg-muted" />
        ) : valueDisplay != null ? (
          valueDisplay
        ) : (
          <AnimatedNumber value={value} />
        )}
      </p>
      <p className={`mt-1 text-xs font-medium ${hintClass}`}>{hint}</p>
    </>
  );

  const className =
    "block rounded-2xl border border-border bg-surface p-4 transition hover:border-primary/25";

  if (href) {
    return (
      <Link href={href} className={className}>
        {body}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${className} w-full text-left`}>
        {body}
      </button>
    );
  }

  return <div className={className}>{body}</div>;
}

function FeedRow({ item }: { item: FeedItem }) {
  const badgeStyles: Record<NonNullable<FeedItem["badge"]>, string> = {
    "AI+": "bg-primary/20 text-primary",
    NEW: "bg-emerald-500/15 text-emerald-400",
    PRO: "bg-amber-500/15 text-amber-300",
  };

  return (
    <div className="flex items-center gap-3 px-5 py-4 transition hover:bg-muted/50">
      <div className="relative shrink-0">
        <span
          className={`grid h-11 w-11 place-content-center rounded-full text-xs font-bold ${item.avatarColor}`}
        >
          {item.initials}
        </span>
        {item.badge && (
          <span
            className={`absolute -bottom-1 -right-1 rounded px-1 py-px text-[9px] font-bold leading-none ${badgeStyles[item.badge]}`}
          >
            {item.badge}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{item.name}</p>
        <p className="mt-0.5 truncate text-xs text-foreground/45">
          {item.jobTitle}
          {item.appliedAgo ? ` — Applied ${item.appliedAgo}` : ""}
        </p>
        {item.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-foreground/50"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="hidden shrink-0 text-right sm:block">
        {item.matchScore != null ? (
          <>
            <p className="text-lg font-semibold tabular-nums text-primary">
              {item.matchScore}%
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground/35">
              Match Score
            </p>
          </>
        ) : (
          <p className="text-xs text-foreground/35">Unscored</p>
        )}
      </div>

      <div className="flex shrink-0 flex-col gap-1.5">
        {item.resumeUrl ? (
          <a
            href={item.resumeUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="View resume"
            className="grid h-8 w-8 place-content-center rounded-lg text-foreground/35 transition hover:bg-secondary hover:text-foreground"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </a>
        ) : (
          <span className="grid h-8 w-8 place-content-center rounded-lg text-foreground/20">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </span>
        )}
        <Link
          href={`/dashboard/candidates/${item.id}`}
          aria-label="Open candidate"
          className="grid h-8 w-8 place-content-center rounded-lg text-foreground/35 transition hover:bg-secondary hover:text-foreground"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
