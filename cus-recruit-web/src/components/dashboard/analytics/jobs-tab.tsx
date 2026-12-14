"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { AnalyticsSnapshot } from "@/lib/analytics";
import type { JobWithCounts } from "@/lib/types";
import { formatRelativeTime } from "@/lib/time";
import {
  CARD,
  Dropdown,
  Icon,
  MiniBars,
  MiniWave,
  PillButton,
  SearchInput,
  StatCard,
  TrendLine,
  trendVs,
} from "@/components/dashboard/analytics/kit";

type StatusFilter = "all" | "published" | "draft";

const EMPLOYMENT_LABEL: Record<string, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
};

const WORK_LABEL: Record<string, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "On-site",
};

function totalApplicants(job: JobWithCounts) {
  return Object.values(job.stageCounts).reduce((s, n) => s + n, 0);
}

function postedAgo(date: Date | string) {
  const rel = formatRelativeTime(date);
  return rel === "Just now" ? "Posted just now" : `Posted ${rel} ago`;
}

function JobMenu({ jobId }: { jobId: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const item =
    "block rounded-lg px-3 py-2 text-[12px] font-medium text-foreground/75 transition hover:bg-muted hover:text-foreground";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Job actions"
        onClick={() => setOpen((v) => !v)}
        className="grid h-7 w-7 place-content-center rounded-lg text-foreground/45 transition hover:bg-muted hover:text-foreground"
      >
        <Icon name="dots" className="h-4 w-4" strokeWidth={3} />
      </button>
      {open ? (
        <div className="absolute right-0 top-8 z-20 w-[170px] rounded-xl border border-border bg-surface p-1 shadow-[0_16px_40px_-12px_rgba(15,23,42,0.25)]">
          <Link href={`/dashboard/jobs/${jobId}`} className={item}>
            View candidates
          </Link>
          <Link href={`/dashboard/jobs/${jobId}/analytics`} className={item}>
            Job analytics
          </Link>
          <Link href={`/dashboard/jobs/${jobId}/edit`} className={item}>
            Edit job
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function StageBox({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "plain" | "interview" | "offered";
}) {
  const styles =
    tone === "interview"
      ? "bg-[#EEF1FE] dark:bg-[#6366F1]/12"
      : tone === "offered" && value > 0
        ? "bg-[#ECFBF3] dark:bg-emerald-500/10"
        : "bg-[#F7F7FA] dark:bg-white/[0.03]";
  const labelColor =
    tone === "interview"
      ? "text-[#4F46E5] dark:text-[#A5B4FC]"
      : tone === "offered" && value > 0
        ? "text-[#16A34A] dark:text-emerald-400"
        : "text-foreground/50";
  const valueColor = value === 0 ? "text-foreground/35" : "text-foreground";

  return (
    <div className={`rounded-lg px-3 py-2.5 text-center ${styles}`}>
      <p className={`text-[10px] font-medium ${labelColor}`}>{label}</p>
      <p className={`mt-0.5 text-[15px] font-bold tabular-nums ${valueColor}`}>{value}</p>
    </div>
  );
}

export function JobsTab({ data }: { data: AnalyticsSnapshot }) {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [location, setLocation] = useState("all");

  const jobs = data.jobs;
  const published = jobs.filter((j) => j.status === "published");
  const drafts = jobs.filter((j) => j.status === "draft");

  const departments = useMemo(
    () => [...new Set(jobs.map((j) => j.team.trim()).filter(Boolean))].sort(),
    [jobs],
  );
  const locations = useMemo(
    () => [...new Set(jobs.map((j) => j.location.trim()).filter(Boolean))].sort(),
    [jobs],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs
      .filter((j) => status === "all" || j.status === status)
      .filter((j) => department === "all" || j.team.trim() === department)
      .filter((j) => location === "all" || j.location.trim() === location)
      .filter(
        (j) =>
          !q ||
          [j.title, j.team, j.location, j.recruiter, ...j.requirementTags]
            .join(" ")
            .toLowerCase()
            .includes(q),
      );
  }, [jobs, status, department, location, query]);

  /* Active candidates (not hired / rejected / on hold) per department. */
  const byDepartment = useMemo(() => {
    const map = new Map<string, number>();
    for (const job of jobs) {
      const active =
        job.stageCounts.applied +
        job.stageCounts.screening +
        job.stageCounts.interview +
        job.stageCounts.offered;
      const key = job.team.trim() || "General";
      map.set(key, (map.get(key) ?? 0) + active);
    }
    return [...map.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [jobs]);
  const pipelineTotal = byDepartment.reduce((s, d) => s + d.value, 0);
  const deptMax = Math.max(...byDepartment.map((d) => d.value), 1);

  const awaitingReview = jobs.reduce(
    (s, j) => s + j.stageCounts.applied + j.stageCounts.screening,
    0,
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Open Positions"
          value={published.length}
          visual={<MiniBars muted={published.length === 0} />}
          footer={
            <TrendLine
              trend={{
                text: `+${data.jobsCreatedInRange}`,
                direction: data.jobsCreatedInRange > 0 ? "up" : "flat",
              }}
              suffix="created this period"
            />
          }
        />
        <StatCard
          label="Total Applicants"
          value={data.kpis.candidateCount.toLocaleString()}
          visual={<MiniBars muted={data.kpis.candidateCount === 0} />}
          footer={
            <TrendLine
              trend={trendVs(data.kpis.candidateCount, data.previous.candidateCount)}
              suffix="from last period"
            />
          }
        />
        <StatCard
          label="In Interview"
          value={data.stageTotals.interview}
          visual={<MiniBars muted={data.stageTotals.interview === 0} />}
          footer={
            <TrendLine
              trend={trendVs(data.stageTotals.interview, data.previous.interviewCount)}
              suffix="from last period"
            />
          }
        />
        <StatCard
          label="Avg. Time to Hire"
          value={
            data.kpis.avgTimeToHireDays != null ? `${data.kpis.avgTimeToHireDays} days` : "—"
          }
          visual={<MiniWave />}
          footer={
            <p className="mt-2 text-[11px] text-foreground/45">
              {data.kpis.hiredCount} hire{data.kpis.hiredCount === 1 ? "" : "s"} this period
            </p>
          }
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <PillButton active={status === "all"} onClick={() => setStatus("all")}>
            All Jobs ({jobs.length})
          </PillButton>
          <PillButton active={status === "published"} onClick={() => setStatus("published")}>
            Active ({published.length})
          </PillButton>
          <PillButton active={status === "draft"} onClick={() => setStatus("draft")}>
            Drafts ({drafts.length})
          </PillButton>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={query} onChange={setQuery} placeholder="Search jobs or keywords..." />
          <Dropdown
            value={department}
            onChange={setDepartment}
            options={[
              { key: "all", label: "All Departments" },
              ...departments.map((d) => ({ key: d, label: d })),
            ]}
          />
          <Dropdown
            value={location}
            onChange={setLocation}
            options={[
              { key: "all", label: "All Locations" },
              ...locations.map((l) => ({ key: l, label: l })),
            ]}
          />
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {visible.length === 0 ? (
            <div className={`${CARD} px-6 py-14 text-center`}>
              <p className="text-[14px] font-semibold text-foreground">No jobs match</p>
              <p className="mt-1 text-[12px] text-foreground/50">
                Try a different filter or search term.
              </p>
            </div>
          ) : (
            visible.map((job) => (
              <article key={job.id} className={`${CARD} p-5`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/dashboard/jobs/${job.id}/analytics`}
                        className="truncate text-[15px] font-bold text-foreground hover:text-[#9365FF]"
                      >
                        {job.title}
                      </Link>
                      {job.status === "published" ? (
                        <span className="rounded-full bg-[#E7F8EE] px-2 py-0.5 text-[10px] font-semibold text-[#16A34A] dark:bg-emerald-500/12 dark:text-emerald-400">
                          Active
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#FFF4E0] px-2 py-0.5 text-[10px] font-semibold text-[#C77700] dark:bg-amber-500/12 dark:text-amber-400">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-foreground/45">
                      {[
                        job.team || "General",
                        job.location
                          ? `${job.location} (${WORK_LABEL[job.workType] ?? job.workType})`
                          : WORK_LABEL[job.workType] ?? job.workType,
                        EMPLOYMENT_LABEL[job.employmentType] ?? job.employmentType,
                        postedAgo(job.createdAt),
                      ].map((part, i) => (
                        <span key={i} className="flex items-center gap-2">
                          {i > 0 ? <span className="h-[3px] w-[3px] rounded-full bg-foreground/30" /> : null}
                          {part}
                        </span>
                      ))}
                    </p>
                  </div>
                  <JobMenu jobId={job.id} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-border pt-4 sm:grid-cols-4">
                  <StageBox label="Applicants" value={totalApplicants(job)} tone="plain" />
                  <StageBox label="Screening" value={job.stageCounts.screening} tone="plain" />
                  <StageBox label="Interview" value={job.stageCounts.interview} tone="interview" />
                  <StageBox label="Offered" value={job.stageCounts.offered} tone="offered" />
                </div>

                <div className="mt-4 flex items-center justify-between text-[11px]">
                  <p className="text-foreground/45">
                    Lead:{" "}
                    <span className="font-medium text-foreground/80">
                      {job.recruiter || "Unassigned"}
                    </span>
                  </p>
                  <Link
                    href={`/dashboard/jobs/${job.id}`}
                    className="inline-flex items-center gap-0.5 font-semibold text-[#9365FF] hover:text-[#7f4dff]"
                  >
                    View Candidates
                    <Icon name="chevronRight" className="h-3 w-3" strokeWidth={2.4} />
                  </Link>
                </div>
              </article>
            ))
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-4">
          <section className={`${CARD} p-5`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[14px] font-bold text-foreground">Pipeline by Department</h3>
                <p className="mt-0.5 text-[11px] text-foreground/45">Active candidates breakdown</p>
              </div>
              <span className="rounded-full bg-[#EEEAFD] px-2.5 py-1 text-[10px] font-semibold text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
                All Active
              </span>
            </div>

            {byDepartment.length === 0 ? (
              <p className="mt-5 text-[12px] text-foreground/45">No jobs yet.</p>
            ) : (
              <ul className="mt-5 space-y-4">
                {byDepartment.map((d) => (
                  <li key={d.label}>
                    <div className="mb-1.5 flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-foreground">{d.label}</span>
                      <span className="text-foreground/60">
                        {d.value} candidate{d.value === 1 ? "" : "s"}
                      </span>
                    </div>
                    <div className="h-[4px] rounded-full bg-[#ECECF2] dark:bg-white/8">
                      <div
                        className="h-full rounded-full bg-[#9365FF]"
                        style={{ width: `${(d.value / deptMax) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="text-[12px] text-foreground/55">Total Pipeline</span>
              <span className="text-[16px] font-bold text-foreground tabular-nums">
                {pipelineTotal}
              </span>
            </div>
          </section>

          <section className={`${CARD} p-5`}>
            <h3 className="text-[14px] font-bold text-foreground">Hiring Workflow</h3>
            <div className="mt-4 space-y-2.5">
              <Link
                href="/dashboard/jobs"
                className="flex items-center gap-3 rounded-xl bg-[#F5F3FE] px-3.5 py-3 transition hover:bg-[#EEEAFD] dark:bg-[#9365FF]/10 dark:hover:bg-[#9365FF]/15"
              >
                <span className="grid h-7 w-7 place-content-center rounded-lg bg-[#9365FF] text-[12px] font-bold text-white">
                  {drafts.length}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-semibold text-foreground">
                    Drafts to publish
                  </span>
                  <span className="block text-[10px] text-foreground/45">
                    Jobs not yet live on your career site
                  </span>
                </span>
                <Icon name="chevronRight" className="h-3.5 w-3.5 text-foreground/40" strokeWidth={2.2} />
              </Link>
              <Link
                href="/dashboard/candidates"
                className="flex items-center gap-3 rounded-xl bg-[#F7F7FA] px-3.5 py-3 transition hover:bg-[#F1F1F6] dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
              >
                <span className="grid h-7 w-7 place-content-center rounded-full bg-[#EEEAFD] text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
                  <Icon name="inbox" className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-semibold text-foreground">
                    Awaiting review
                  </span>
                  <span className="block text-[10px] text-foreground/45">
                    {awaitingReview} candidate{awaitingReview === 1 ? "" : "s"} in Applied &amp; Screening
                  </span>
                </span>
                <Icon name="chevronRight" className="h-3.5 w-3.5 text-foreground/40" strokeWidth={2.2} />
              </Link>
              <Link
                href="/dashboard/jobs/new"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#B9A3FF] px-3.5 py-3 text-[12px] font-semibold text-[#9365FF] transition hover:bg-[#F5F3FE] dark:border-[#9365FF]/50 dark:hover:bg-[#9365FF]/10"
              >
                <Icon name="plus" className="h-3.5 w-3.5" strokeWidth={2.2} />
                Create New Job
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
