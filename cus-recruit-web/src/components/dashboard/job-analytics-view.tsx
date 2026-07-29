"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DonutChart,
  FunnelSteps,
  Sparkline,
  STAGE_CHART_COLORS,
} from "@/components/dashboard/analytics/charts";
import {
  EmptyReport,
  KpiStrip,
  ReportPanel,
} from "@/components/dashboard/analytics/ui";
import { btnSecondary } from "@/lib/ui";
import { PIPELINE_STAGES } from "@/lib/stages";
import { formatShortDate } from "@/lib/time";
import type { JobPipeline, JobWithCounts, PipelineCandidate } from "@/lib/types";

interface JobAnalyticsViewProps {
  jobId: string;
}

export function JobAnalyticsView({ jobId }: JobAnalyticsViewProps) {
  const [job, setJob] = useState<JobWithCounts | null>(null);
  const [pipeline, setPipeline] = useState<JobPipeline | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [jobRes, pipelineRes] = await Promise.all([
        fetch(`/api/jobs/${jobId}`),
        fetch(`/api/candidates?jobId=${jobId}`),
      ]);

      const jobData = (await jobRes.json()) as { job?: JobWithCounts };
      if (jobRes.ok && jobData.job) setJob(jobData.job);
      else setJob(null);

      if (pipelineRes.ok) {
        const pipelineData = (await pipelineRes.json()) as {
          pipelines?: JobPipeline[];
        };
        setPipeline(pipelineData.pipelines?.[0] ?? null);
      } else {
        setPipeline(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    void load();
  }, [load]);

  const allCandidates = useMemo(() => {
    if (!pipeline) return [] as PipelineCandidate[];
    return PIPELINE_STAGES.flatMap((s) => pipeline.candidates[s.key] ?? []);
  }, [pipeline]);

  const totalCandidates = allCandidates.length;
  const hiredCount = job?.stageCounts.hired ?? 0;
  const conversionRate =
    totalCandidates > 0
      ? Math.round((hiredCount / totalCandidates) * 1000) / 10
      : 0;

  const stageFunnel = useMemo(() => {
    if (!job) return [];
    return PIPELINE_STAGES.map((stage, index) => {
      const remaining = PIPELINE_STAGES.slice(index).reduce(
        (sum, s) => sum + (job.stageCounts[s.key] ?? 0),
        0,
      );
      return {
        label: stage.label,
        count: remaining,
        pct:
          totalCandidates > 0
            ? Math.round((remaining / totalCandidates) * 1000) / 10
            : 0,
      };
    });
  }, [job, totalCandidates]);

  const timeline = useMemo(() => {
    const days = 28;
    const buckets: { value: number; label: string }[] = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      buckets.push({
        value: allCandidates.filter(
          (c) => new Date(c.createdAt).toISOString().slice(0, 10) === key,
        ).length,
        label: d.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        }),
      });
    }
    return buckets;
  }, [allCandidates]);

  const recent = useMemo(() => {
    return [...allCandidates]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 8);
  }, [allCandidates]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-foreground/50">Loading analytics…</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <p className="text-sm text-foreground/50">Job not found.</p>
        <Link href="/dashboard/jobs" className={btnSecondary}>
          Back to jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-6 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-3 text-sm">
            <Link
              href="/dashboard/analytics?tab=jobs&report=jobs"
              className="inline-flex items-center gap-1 font-medium text-foreground/50 transition hover:text-primary"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Analytics hub
            </Link>
            <span className="text-foreground/25">/</span>
            <Link
              href={`/dashboard/jobs/${jobId}`}
              className="font-medium text-foreground/50 transition hover:text-primary"
            >
              Applications
            </Link>
          </div>
          <p className="page-eyebrow">Single role</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            {job.title}
          </h1>
          <p className="mt-1 text-sm text-foreground/50">
            {job.team || "General"}
            {job.location ? ` · ${job.location}` : ""}
            {` · ${job.employmentType}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/dashboard/jobs/${jobId}/edit`} className={btnSecondary}>
            Edit job
          </Link>
          <Link
            href={`/dashboard/jobs/${jobId}`}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition"
          >
            Open pipeline
          </Link>
        </div>
      </div>

      <KpiStrip
        items={[
          { label: "Applications", value: totalCandidates },
          { label: "In pipeline", value: Math.max(totalCandidates - hiredCount, 0) },
          { label: "Hired", value: hiredCount },
          { label: "Hire rate", value: `${conversionRate}%` },
        ]}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PIPELINE_STAGES.slice(0, 4).map((stage) => {
          const count = job.stageCounts[stage.key];
          const pct =
            totalCandidates > 0
              ? Math.round((count / totalCandidates) * 1000) / 10
              : 0;
          return (
            <div
              key={stage.key}
              className="group relative overflow-hidden rounded-2xl border border-border transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_12px_32px_-14px_rgba(var(--primary-shadow),0.3)]"
              style={{
                background: `linear-gradient(135deg, color-mix(in srgb, ${STAGE_CHART_COLORS[stage.key]} 18%, transparent), var(--surface))`,
              }}
            >
              <div className="px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground/45">
                  {stage.label}
                </p>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
                  {count}
                </p>
                <p className="mt-1 text-xs text-transparent transition-colors duration-200 group-hover:text-foreground/50">
                  {pct}% of candidates · {count === 1 ? "1 person" : `${count} people`}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ReportPanel
            title="Applications over time"
            description="Last 28 days"
          >
            <Sparkline
              values={timeline.map((d) => d.value)}
              labels={timeline.map((d) => d.label)}
              valueLabel="Applications"
            />
          </ReportPanel>
        </div>
        <div className="lg:col-span-2">
          <ReportPanel title="Stage mix">
            <DonutChart
              centerValue={String(totalCandidates)}
              centerLabel="Total"
              segments={PIPELINE_STAGES.map((s) => ({
                label: s.label,
                value: job.stageCounts[s.key],
                color: STAGE_CHART_COLORS[s.key],
              }))}
            />
          </ReportPanel>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ReportPanel title="Conversion funnel">
          {totalCandidates === 0 ? (
            <EmptyReport
              title="No candidates yet"
              description="Share the career page to start collecting applications."
            />
          ) : (
            <FunnelSteps steps={stageFunnel} />
          )}
        </ReportPanel>

        <ReportPanel title="Recent candidates">
          {recent.length === 0 ? (
            <p className="text-sm text-foreground/45">No applications yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((candidate) => (
                <li
                  key={candidate.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-content-center rounded-full text-[10px] font-bold ${candidate.avatarColor}`}
                    >
                      {candidate.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {candidate.name}
                      </p>
                      <p className="truncate text-xs capitalize text-foreground/45">
                        {candidate.status}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-foreground/40">
                    {formatShortDate(new Date(candidate.createdAt))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </ReportPanel>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface px-5 py-4">
          <p className="text-xs font-medium text-foreground/50">Status</p>
          <p className="mt-1 font-semibold capitalize text-primary">{job.status}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface px-5 py-4">
          <p className="text-xs font-medium text-foreground/50">Recruiter</p>
          <p className="mt-1 font-semibold text-foreground">
            {job.recruiter || "Unassigned"}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface px-5 py-4">
          <p className="text-xs font-medium text-foreground/50">Posted</p>
          <p className="mt-1 font-semibold text-foreground">
            {formatShortDate(new Date(job.createdAt))}
          </p>
        </div>
      </div>
    </div>
  );
}
