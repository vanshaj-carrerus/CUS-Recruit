"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { useSession } from "@/hooks/use-session";

type DashboardStats = {
  openJobs: number;
  activeCandidates: number;
  interviews: number;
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

export function CompanyDashboard() {
  const { user, tenant, hasPermission } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [lastCreatedLink, setLastCreatedLink] = useState<string | null>(null);
  const canManageApps = hasPermission("applications.manage");
  const canManageJobs = hasPermission("jobs.manage");

  const loadDashboard = useCallback(async () => {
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
            const activeCandidates = jobs.reduce((sum, job) => {
              const counts = job.stageCounts ?? {};
              return (
                sum +
                Object.entries(counts).reduce((inner, [stage, count]) => {
                  if (stage === "hired" || stage === "rejected") return inner;
                  return inner + (typeof count === "number" ? count : 0);
                }, 0)
              );
            }, 0);
            setStats((prev) => ({
              openJobs,
              activeCandidates,
              interviews: prev?.interviews ?? 0,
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
              activeCandidates: prev?.activeCandidates ?? 0,
              interviews: list.length,
            }));
          })
          .catch(() => undefined),
      );
    }

    await Promise.all(requests);
  }, [canManageApps, canManageJobs]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleCreateInterview = async () => {
    setCreating(true);
    setCreateError(null);
    setLastCreatedLink(null);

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

  return (
    <main className="animate-fade-up space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="page-eyebrow">{tenant?.name ?? "Workspace"}</p>
          <h1 className="page-title">
            {greetingForHour(hour)}, {firstName}
          </h1>
          <p className="page-description">
            Your hiring overview — open roles, pipeline activity, and upcoming
            Zoom interviews.
          </p>
        </div>

        {canManageApps && (
          <button
            type="button"
            onClick={() => void handleCreateInterview()}
            disabled={creating}
            className="btn-primary disabled:opacity-60"
          >
            {creating ? "Creating…" : "Schedule Zoom interview"}
          </button>
        )}
      </div>

      {createError && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {createError}
        </p>
      )}

      {lastCreatedLink && (
        <div className="rounded-xl border border-success/25 bg-success/10 px-4 py-3 text-sm text-foreground">
          Interview created. Candidate link copied when possible:{" "}
          <Link
            href={lastCreatedLink}
            className="font-medium text-primary underline-offset-2 hover:underline"
            target="_blank"
          >
            {lastCreatedLink}
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Open jobs"
          value={stats?.openJobs}
          href={canManageJobs ? "/dashboard/jobs" : undefined}
          accent="bg-primary/15 text-primary"
        />
        <StatCard
          label="Active candidates"
          value={stats?.activeCandidates}
          href={canManageApps ? "/dashboard/candidates" : undefined}
          accent="bg-accent/15 text-accent"
        />
        <StatCard
          label="Upcoming interviews"
          value={stats?.interviews}
          accent="bg-success/15 text-success"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="surface-card rounded-2xl border border-border p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Upcoming meetings
              </h2>
              <p className="mt-1 text-sm text-foreground/50">
                Zoom interviews scheduled in this workspace
              </p>
            </div>
            {canManageApps && (
              <button
                type="button"
                onClick={() => void handleCreateInterview()}
                disabled={creating}
                className="grid h-9 w-9 place-content-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                aria-label="Schedule interview"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            )}
          </div>

          {!canManageApps ? (
            <p className="text-sm text-foreground/50">
              You need applications access to manage interviews.
            </p>
          ) : interviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-10 text-center">
              <p className="text-sm font-medium text-foreground/70">
                No upcoming Zoom interviews
              </p>
              <p className="mt-1 text-xs text-foreground/45">
                Schedule one to generate a guest join link for candidates.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {interviews.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.topic}
                    </p>
                    <p className="mt-0.5 text-xs text-foreground/45">
                      {formatMeetingTime(item.startTime, item.timezone)}
                      {item.durationMinutes
                        ? ` · ${item.durationMinutes} min`
                        : ""}
                    </p>
                  </div>
                  <Link
                    href={item.candidateJoinPath}
                    target="_blank"
                    className="btn-secondary shrink-0 text-xs"
                  >
                    Open lobby
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-4">
          <QuickLink
            href="/dashboard/jobs"
            title="Jobs"
            description="Publish roles and manage openings"
            enabled={canManageJobs}
          />
          <QuickLink
            href="/dashboard/candidates"
            title="Candidates"
            description="Move people through your pipeline"
            enabled={canManageApps}
          />
          <QuickLink
            href="/dashboard/applications"
            title="Applications"
            description="Review new applications by job"
            enabled={canManageApps}
          />
          <QuickLink
            href="/dashboard/analytics"
            title="Analytics"
            description="Track hiring performance"
            enabled={canManageJobs || canManageApps}
          />
        </section>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  href,
  accent,
}: {
  label: string;
  value?: number;
  href?: string;
  accent: string;
}) {
  const content = (
    <>
      <span
        className={`inline-flex rounded-lg px-2 py-1 text-[11px] font-semibold uppercase tracking-wide ${accent}`}
      >
        {label}
      </span>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
        {typeof value === "number" ? value : "—"}
      </p>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="surface-card block rounded-2xl border border-border p-5 transition hover:border-primary/30 hover:shadow-md"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="surface-card rounded-2xl border border-border p-5">{content}</div>
  );
}

function QuickLink({
  href,
  title,
  description,
  enabled,
}: {
  href: string;
  title: string;
  description: string;
  enabled: boolean;
}) {
  if (!enabled) return null;

  return (
    <Link
      href={href}
      className="surface-card flex items-center justify-between gap-3 rounded-2xl border border-border p-4 transition hover:border-primary/30"
    >
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-0.5 text-xs text-foreground/50">{description}</p>
      </div>
      <svg
        className="h-4 w-4 shrink-0 text-foreground/35"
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
