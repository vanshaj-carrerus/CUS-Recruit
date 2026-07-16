"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { useSession } from "@/hooks/use-session";

type DashboardStats = {
  openJobs: number;
  draftJobs: number;
  activeCandidates: number;
  interviews: number;
  stageCounts: Record<string, number>;
};

type InterviewItem = {
  id: string;
  token: string;
  topic: string;
  startTime: string | null;
  durationMinutes: number;
  timezone: string;
  candidateJoinPath: string;
};

/** Soft “ice cream” stage accents — flat, no gradients */
const PIPELINE_PREVIEW = [
  { key: "applied", label: "Applied", dot: "bg-[#7EB8D4]", chip: "bg-[#E8F4FA] text-[#3D6F88]" },
  { key: "screening", label: "Screening", dot: "bg-[#E8B86D]", chip: "bg-[#FBF3E6] text-[#8A6A35]" },
  { key: "interview", label: "Interview", dot: "bg-[#A78BFA]", chip: "bg-[#F3EFFE] text-[#6B5B95]" },
  { key: "offered", label: "Offered", dot: "bg-[#F0A8C0]", chip: "bg-[#FDF0F4] text-[#9A5A70]" },
  { key: "hired", label: "Hired", dot: "bg-[#8FCBB0]", chip: "bg-[#EDF7F2] text-[#4A7A64]" },
] as const;

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatMeetingTime(iso: string | null, timezone: string) {
  if (!iso) return "Unscheduled";
  try {
    return new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: timezone || undefined,
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleString();
  }
}

function formatMeetingDay(iso: string | null) {
  if (!iso) return { day: "—", month: "" };
  const date = new Date(iso);
  return {
    day: date.getDate().toString(),
    month: date.toLocaleString(undefined, { month: "short" }),
  };
}

function isSoon(iso: string | null) {
  if (!iso) return false;
  const diff = new Date(iso).getTime() - Date.now();
  return diff > 0 && diff < 24 * 60 * 60 * 1000;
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

export function CompanyDashboard() {
  const { user, tenant, hasPermission, loading: sessionLoading } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [lastCreatedLink, setLastCreatedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const canManageApps = hasPermission("applications.manage");
  const canManageJobs = hasPermission("jobs.manage");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    const requests: Promise<void>[] = [];

    if (canManageJobs || canManageApps) {
      requests.push(
        fetch("/api/jobs")
          .then(async (res) => {
            if (!res.ok) return;
            const payload = await res.json();
            const jobs = (payload.jobs ?? []) as Array<{
              status: string;
              stageCounts?: Record<string, number>;
            }>;
            const openJobs = jobs.filter((j) => j.status === "published").length;
            const draftJobs = jobs.filter((j) => j.status === "draft").length;
            const stageCounts: Record<string, number> = {
              applied: 0,
              screening: 0,
              interview: 0,
              offered: 0,
              hired: 0,
            };
            let activeCandidates = 0;
            for (const job of jobs) {
              const counts = job.stageCounts ?? {};
              for (const [stage, count] of Object.entries(counts)) {
                const n = typeof count === "number" ? count : 0;
                if (stage in stageCounts) stageCounts[stage] += n;
                if (stage !== "hired" && stage !== "rejected") activeCandidates += n;
              }
            }
            setStats((prev) => ({
              openJobs,
              draftJobs,
              activeCandidates,
              interviews: prev?.interviews ?? 0,
              stageCounts,
            }));
          })
          .catch(() => undefined),
      );
    }

    if (canManageApps) {
      requests.push(
        fetch("/api/zoom/interviews")
          .then(async (res) => {
            if (!res.ok) return;
            const payload = await res.json();
            const list = (payload.interviews ?? []) as InterviewItem[];
            setInterviews(list);
            setStats((prev) => ({
              openJobs: prev?.openJobs ?? 0,
              draftJobs: prev?.draftJobs ?? 0,
              activeCandidates: prev?.activeCandidates ?? 0,
              interviews: list.length,
              stageCounts: prev?.stageCounts ?? {
                applied: 0,
                screening: 0,
                interview: 0,
                offered: 0,
                hired: 0,
              },
            }));
          })
          .catch(() => undefined),
      );
    }

    await Promise.all(requests);
    setLoading(false);
  }, [canManageApps, canManageJobs]);

  useEffect(() => {
    if (sessionLoading) return;
    void loadDashboard();
  }, [loadDashboard, sessionLoading]);

  const handleCreateInterview = async () => {
    setCreating(true);
    setCreateError(null);
    setLastCreatedLink(null);
    setCopied(false);

    try {
      const start = new Date(Date.now() + 15 * 60 * 1000);
      const response = await fetch("/api/zoom/create-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: `Interview with ${user?.name ?? "candidate"}`,
          startTime: start.toISOString(),
          durationMinutes: 45,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
          role: 1,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "Could not create interview.");
      }

      const path = payload.candidateJoinPath as string;
      setLastCreatedLink(path);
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

  const hour = new Date().getHours();
  const firstName = user?.name?.split(" ")[0] ?? "there";
  const todayLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      }).format(new Date()),
    [],
  );

  const pipelineTotal = useMemo(() => {
    if (!stats?.stageCounts) return 0;
    return PIPELINE_PREVIEW.reduce(
      (sum, stage) => sum + (stats.stageCounts[stage.key] ?? 0),
      0,
    );
  }, [stats]);

  const nextInterview = interviews[0] ?? null;

  return (
    <main className="animate-fade-up space-y-7">
      {/* Hero — minimal */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="grid lg:grid-cols-[1.2fr_0.9fr]">
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <p className="text-xs font-medium text-foreground/40">
              {tenant?.name ?? "Workspace"} · {todayLabel}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-[2.1rem]">
              {greetingForHour(hour)}, {firstName}
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-foreground/50">
              Hiring overview — roles, pipeline, and Zoom interviews in one place.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {canManageJobs && (
                <Link
                  href="/dashboard/jobs/new"
                  className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm text-white"
                >
                  Post a job
                </Link>
              )}
              {canManageApps && (
                <button
                  type="button"
                  onClick={() => void handleCreateInterview()}
                  disabled={creating}
                  className="btn-secondary inline-flex items-center gap-2 px-4 py-2 text-sm disabled:opacity-60"
                >
                  {creating ? "Creating…" : "Schedule interview"}
                </button>
              )}
              {canManageApps && (
                <Link
                  href="/dashboard/candidates"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-foreground/55 transition hover:text-primary"
                >
                  Review pipeline →
                </Link>
              )}
            </div>
          </div>

          <div className="relative min-h-[200px] border-t border-border bg-[#F7F5F2] lg:min-h-full lg:border-l lg:border-t-0 dark:bg-secondary">
            <Image
              src="/images/dashboard-hero-ats.png"
              alt=""
              fill
              priority
              className="object-cover object-center opacity-80 mix-blend-multiply dark:opacity-50 dark:mix-blend-normal"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
            {nextInterview && (
              <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-border bg-surface/95 p-3.5 shadow-sm backdrop-blur-sm sm:left-auto sm:right-4 sm:w-72">
                <p className="text-[11px] font-medium uppercase tracking-wider text-foreground/40">
                  Next interview
                </p>
                <p className="mt-1 truncate text-sm font-semibold text-foreground">
                  {nextInterview.topic}
                </p>
                <p className="mt-0.5 text-xs text-foreground/45">
                  {formatMeetingTime(nextInterview.startTime, nextInterview.timezone)}
                </p>
                <Link
                  href={nextInterview.candidateJoinPath}
                  target="_blank"
                  className="mt-2 inline-block text-xs font-medium text-primary hover:underline"
                >
                  Open lobby
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {createError && (
        <p className="alert-error rounded-xl px-4 py-3 text-sm">{createError}</p>
      )}

      {lastCreatedLink && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#8FCBB0]/40 bg-[#EDF7F2] px-4 py-3 text-sm text-[#4A7A64] dark:border-success/30 dark:bg-success/10 dark:text-success">
          <p>
            Interview ready{copied ? " — link copied" : ""}.
          </p>
          <Link
            href={lastCreatedLink}
            className="font-medium underline-offset-2 hover:underline"
            target="_blank"
          >
            Open lobby
          </Link>
        </div>
      )}

      {/* KPI — soft flat pastels */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Open jobs"
          value={stats?.openJobs}
          href={canManageJobs ? "/dashboard/jobs" : undefined}
          loading={loading || sessionLoading}
          hint={
            typeof stats?.draftJobs === "number" && stats.draftJobs > 0
              ? `${stats.draftJobs} draft${stats.draftJobs === 1 ? "" : "s"}`
              : "Published"
          }
          soft="bg-[#EEF2FF]"
          iconWrap="bg-[#C7D2FE] text-[#4338CA]"
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          }
        />
        <StatCard
          label="Active candidates"
          value={stats?.activeCandidates}
          href={canManageApps ? "/dashboard/candidates" : undefined}
          loading={loading || sessionLoading}
          hint="In pipeline"
          soft="bg-[#E8F4FA]"
          iconWrap="bg-[#B8D9EA] text-[#3D6F88]"
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <StatCard
          label="Interviews"
          value={stats?.interviews}
          loading={loading || sessionLoading}
          hint="Upcoming Zoom"
          soft="bg-[#EDF7F2]"
          iconWrap="bg-[#B8DFCB] text-[#4A7A64]"
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          }
        />
        <StatCard
          label="Hired"
          value={stats?.stageCounts?.hired}
          href={canManageApps ? "/dashboard/candidates" : undefined}
          loading={loading || sessionLoading}
          hint="Closed roles"
          soft="bg-[#FDF0F4]"
          iconWrap="bg-[#F0C4D2] text-[#9A5A70]"
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.3fr_0.9fr]">
        {/* Meetings */}
        <section className="rounded-2xl border border-border bg-surface">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Upcoming meetings</h2>
              <p className="mt-0.5 text-xs text-foreground/45">Zoom interview lobbies</p>
            </div>
            {canManageApps && (
              <button
                type="button"
                onClick={() => void handleCreateInterview()}
                disabled={creating}
                className="grid h-8 w-8 place-content-center rounded-lg bg-primary text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                aria-label="Schedule interview"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            )}
          </div>

          <div className="p-4">
            {!canManageApps ? (
              <EmptyState
                title="Access needed"
                description="You need applications permission to manage interviews."
              />
            ) : loading || sessionLoading ? (
              <div className="space-y-2">
                {[0, 1].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-muted/60" />
                ))}
              </div>
            ) : interviews.length === 0 ? (
              <EmptyState
                title="No upcoming interviews"
                description="Schedule one to create a guest join link for candidates."
                action={
                  <button
                    type="button"
                    onClick={() => void handleCreateInterview()}
                    disabled={creating}
                    className="btn-primary mt-3 px-3 py-1.5 text-xs text-white disabled:opacity-60"
                  >
                    {creating ? "Creating…" : "Schedule interview"}
                  </button>
                }
              />
            ) : (
              <ul className="divide-y divide-border">
                {interviews.map((item) => {
                  const { day, month } = formatMeetingDay(item.startTime);
                  return (
                    <li
                      key={item.id}
                      className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="grid h-12 w-12 shrink-0 place-content-center rounded-xl bg-[#F7F5F2] text-center dark:bg-secondary">
                        <span className="text-[10px] font-medium uppercase text-foreground/40">
                          {month}
                        </span>
                        <span className="text-base font-semibold leading-none text-foreground">
                          {day}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-medium text-foreground">
                            {item.topic}
                          </p>
                          {isSoon(item.startTime) && (
                            <span className="rounded-md bg-[#FBF3E6] px-1.5 py-0.5 text-[10px] font-medium text-[#8A6A35]">
                              Soon
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-foreground/45">
                          {formatMeetingTime(item.startTime, item.timezone)}
                          {item.durationMinutes ? ` · ${item.durationMinutes} min` : ""}
                        </p>
                      </div>
                      <Link
                        href={item.candidateJoinPath}
                        target="_blank"
                        className="btn-secondary shrink-0 px-2.5 py-1 text-xs"
                      >
                        Lobby
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        <div className="space-y-5">
          {/* Pipeline */}
          <section className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Pipeline</h2>
                <p className="mt-0.5 text-xs text-foreground/45">Candidates by stage</p>
              </div>
              {canManageApps && (
                <Link
                  href="/dashboard/candidates"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  View all
                </Link>
              )}
            </div>

            {loading || sessionLoading ? (
              <div className="h-24 animate-pulse rounded-xl bg-muted/60" />
            ) : pipelineTotal === 0 ? (
              <EmptyState
                title="No candidates yet"
                description="Applications will show up here by stage."
                compact
              />
            ) : (
              <div className="space-y-3">
                <div className="flex h-2 overflow-hidden rounded-full bg-muted">
                  {PIPELINE_PREVIEW.map((stage) => {
                    const count = stats?.stageCounts?.[stage.key] ?? 0;
                    if (!count) return null;
                    const width = Math.max((count / pipelineTotal) * 100, 4);
                    return (
                      <div
                        key={stage.key}
                        className={stage.dot}
                        style={{ width: `${width}%` }}
                        title={`${stage.label}: ${count}`}
                      />
                    );
                  })}
                </div>
                <ul className="grid grid-cols-2 gap-2">
                  {PIPELINE_PREVIEW.map((stage) => (
                    <li
                      key={stage.key}
                      className={`rounded-xl px-3 py-2.5 ${stage.chip}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${stage.dot}`} />
                        <span className="text-[11px] font-medium opacity-80">
                          {stage.label}
                        </span>
                      </div>
                      <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                        <AnimatedNumber value={stats?.stageCounts?.[stage.key] ?? 0} />
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Quick links */}
          <section className="rounded-2xl border border-border bg-surface p-4">
            <h2 className="mb-3 px-1 text-sm font-semibold text-foreground">
              Quick links
            </h2>
            <div className="space-y-0.5">
              <QuickLink
                href="/dashboard/jobs"
                title="Jobs"
                description="Manage openings"
                enabled={canManageJobs}
                tint="bg-[#EEF2FF] text-[#4338CA]"
              />
              <QuickLink
                href="/dashboard/candidates"
                title="Candidates"
                description="Pipeline stages"
                enabled={canManageApps}
                tint="bg-[#E8F4FA] text-[#3D6F88]"
              />
              <QuickLink
                href="/dashboard/applications"
                title="Applications"
                description="Inbound reviews"
                enabled={canManageApps}
                tint="bg-[#FBF3E6] text-[#8A6A35]"
              />
              <QuickLink
                href="/dashboard/analytics"
                title="Analytics"
                description="Hiring reports"
                enabled={canManageJobs || canManageApps}
                tint="bg-[#EDF7F2] text-[#4A7A64]"
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  href,
  icon,
  hint,
  soft,
  iconWrap,
  loading,
}: {
  label: string;
  value?: number;
  href?: string;
  icon: ReactNode;
  hint: string;
  soft: string;
  iconWrap: string;
  loading?: boolean;
}) {
  const body = (
    <>
      <div className={`grid h-9 w-9 place-content-center rounded-lg ${iconWrap}`}>
        {icon}
      </div>
      <p className="mt-3 text-[11px] font-medium uppercase tracking-wider text-foreground/40">
        {label}
      </p>
      <p className="mt-0.5 text-2xl font-semibold tabular-nums tracking-tight text-foreground">
        {loading ? (
          <span className="inline-block h-7 w-10 animate-pulse rounded bg-muted" />
        ) : (
          <AnimatedNumber value={value} />
        )}
      </p>
      <p className="mt-0.5 text-xs text-foreground/40">{hint}</p>
    </>
  );

  const className = `block rounded-2xl border border-border/60 p-4 transition hover:border-border ${soft} dark:bg-surface`;

  if (href) {
    return (
      <Link href={href} className={className}>
        {body}
      </Link>
    );
  }

  return <div className={className}>{body}</div>;
}

function QuickLink({
  href,
  title,
  description,
  enabled,
  tint,
}: {
  href: string;
  title: string;
  description: string;
  enabled: boolean;
  tint: string;
}) {
  if (!enabled) return null;

  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-secondary/80"
    >
      <span className={`grid h-8 w-8 shrink-0 place-content-center rounded-lg text-xs font-semibold ${tint}`}>
        {title.slice(0, 1)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-foreground/40">{description}</p>
      </div>
      <svg
        className="h-3.5 w-3.5 text-foreground/25 transition group-hover:text-foreground/50"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}

function EmptyState({
  title,
  description,
  action,
  compact,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`text-center ${compact ? "py-4" : "py-10"}`}>
      <p className="text-sm font-medium text-foreground/70">{title}</p>
      <p className="mx-auto mt-1 max-w-xs text-xs text-foreground/40">{description}</p>
      {action}
    </div>
  );
}
