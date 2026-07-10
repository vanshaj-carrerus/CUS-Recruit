"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PIPELINE_STAGES } from "@/lib/stages";
import { formatShortDate } from "@/lib/time";
import type { JobWithCounts } from "@/lib/types";

interface JobAnalyticsViewProps {
  jobId: string;
}

interface JobAnalyticsData extends JobWithCounts {
  updatedAt?: Date;
  candidates?: Array<{ id: string; status: string; createdAt: string }>;
}

export function JobAnalyticsView({ jobId }: JobAnalyticsViewProps) {
  const [job, setJob] = useState<JobAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadJob = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/jobs/${jobId}`);
      const data = (await response.json()) as { job?: JobAnalyticsData };
      if (response.ok && data.job) {
        setJob(data.job);
      }
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    void loadJob();
  }, [loadJob]);

  const totalCandidates = useMemo(
    () =>
      job
        ? Object.values(job.stageCounts).reduce((a, b) => a + b, 0)
        : 0,
    [job],
  );

  const hiredCount = job?.stageCounts.hired ?? 0;
  const conversionRate =
    totalCandidates > 0
      ? Math.round((hiredCount / totalCandidates) * 100)
      : 0;

  const stageFunnel = useMemo(() => {
    if (!job) return [];
    let running = totalCandidates;
    return PIPELINE_STAGES.map((stage) => {
      const count = job.stageCounts[stage.key];
      const pct = totalCandidates > 0 ? Math.round((count / totalCandidates) * 100) : 0;
      const entry = { ...stage, count, pct, running };
      running -= count;
      return entry;
    });
  }, [job, totalCandidates]);

  const recentApplications = useMemo(() => {
    if (!job?.candidates?.length) return [];
    return [...job.candidates]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);
  }, [job]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-foreground/50">Loading analytics...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <p className="text-sm text-foreground/50">Job not found.</p>
        <Link href="/dashboard" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">
          Back to jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href={`/dashboard/jobs/${jobId}/edit`}
            className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-foreground/50 transition hover:text-primary"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to edit
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {job.title}
          </h1>
          <p className="mt-1 text-sm text-foreground/50">Recruitment analytics</p>
        </div>
        <Link
          href="/dashboard/applications"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2 text-sm font-medium text-foreground/70 transition hover:border-primary/30 hover:text-primary"
        >
          Open pipeline
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total applicants", value: totalCandidates },
          { label: "In pipeline", value: totalCandidates - hiredCount },
          { label: "Hired", value: hiredCount },
          { label: "Hire rate", value: `${conversionRate}%` },
        ].map((stat) => (
          <div key={stat.label} className="surface-card rounded-xl border border-border px-5 py-4">
            <p className="text-xs font-medium text-foreground/50">{stat.label}</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card rounded-xl border border-border p-6">
          <h2 className="text-sm font-semibold text-foreground">Pipeline funnel</h2>
          <p className="mt-1 text-xs text-foreground/45">
            Candidate distribution across stages
          </p>
          <div className="mt-6 space-y-4">
            {stageFunnel.map((stage) => (
              <div key={stage.key}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{stage.label}</span>
                  <span className="text-foreground/50">
                    {stage.count} ({stage.pct}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${Math.max(stage.pct, stage.count > 0 ? 4 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-xl border border-border p-6">
          <h2 className="text-sm font-semibold text-foreground">Stage breakdown</h2>
          <p className="mt-1 text-xs text-foreground/45">Live counts per stage</p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {PIPELINE_STAGES.map((stage) => (
              <div
                key={stage.key}
                className="rounded-xl border border-border px-4 py-3 text-center"
              >
                <p className={`text-2xl font-semibold ${stage.color.split(" ")[1]}`}>
                  {job.stageCounts[stage.key]}
                </p>
                <p className="mt-0.5 text-xs font-medium text-foreground/50">
                  {stage.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="surface-card rounded-xl border border-border p-6">
        <h2 className="text-sm font-semibold text-foreground">Recent applications</h2>
        {recentApplications.length === 0 ? (
          <p className="mt-4 text-sm text-foreground/45">
            No applications yet. Share the career page link to start receiving candidates.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {recentApplications.map((candidate) => (
              <li
                key={candidate.id}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <span className="capitalize text-foreground/70">
                  {candidate.status}
                </span>
                <span className="text-foreground/45">
                  {formatShortDate(new Date(candidate.createdAt))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-secondary/50 px-5 py-4">
          <p className="text-xs font-medium text-foreground/50">Status</p>
          <p className="mt-1 font-semibold capitalize text-primary">{job.status}</p>
        </div>
        <div className="rounded-xl border border-border bg-secondary/50 px-5 py-4">
          <p className="text-xs font-medium text-foreground/50">Location</p>
          <p className="mt-1 font-semibold text-foreground">{job.location || "—"}</p>
        </div>
        <div className="rounded-xl border border-border bg-secondary/50 px-5 py-4">
          <p className="text-xs font-medium text-foreground/50">Recruiter</p>
          <p className="mt-1 font-semibold text-foreground">{job.recruiter || "Unassigned"}</p>
        </div>
      </div>
    </div>
  );
}
