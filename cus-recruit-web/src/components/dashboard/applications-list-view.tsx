"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PillSelect, type PillOption } from "@/components/dashboard/pill-select";
import { STAGE_TONES, shortAgo } from "@/components/dashboard/stage-tones";
import { PIPELINE_STAGES, type PipelineStage } from "@/lib/stages";
import { formatShortDate } from "@/lib/time";
import type { JobPipeline, PipelineCandidate } from "@/lib/types";

export type ApplicationRow = PipelineCandidate & {
  jobId: string;
  jobTitle: string;
  jobTeam: string;
  jobInitials: string;
  jobColor: string;
};

type SortKey = "newest" | "oldest" | "name" | "stage";

function flattenPipelines(pipelines: JobPipeline[]): ApplicationRow[] {
  const rows: ApplicationRow[] = [];
  for (const pipeline of pipelines) {
    for (const stage of PIPELINE_STAGES) {
      for (const candidate of pipeline.candidates[stage.key]) {
        rows.push({
          ...candidate,
          jobId: pipeline.id,
          jobTitle: pipeline.title,
          jobTeam: pipeline.team || "No department",
          jobInitials: pipeline.initials,
          jobColor: pipeline.color,
        });
      }
    }
  }
  return rows;
}

function stageMeta(status: string) {
  return PIPELINE_STAGES.find((stage) => stage.key === status);
}

function stagePill(status: string) {
  return STAGE_TONES[status as PipelineStage]?.pill ?? "bg-muted text-foreground/60";
}

const STAGE_ORDER = Object.fromEntries(
  PIPELINE_STAGES.map((stage, index) => [stage.key, index]),
) as Record<string, number>;

function sortRows(rows: ApplicationRow[], sort: SortKey): ApplicationRow[] {
  const copy = [...rows];
  switch (sort) {
    case "oldest":
      return copy.sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
    case "name":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case "stage":
      return copy.sort((a, b) => {
        const stageDiff =
          (STAGE_ORDER[a.status] ?? 99) - (STAGE_ORDER[b.status] ?? 99);
        if (stageDiff !== 0) return stageDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    default:
      return copy.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }
}

const STAGE_OPTIONS: PillOption<PipelineStage>[] = PIPELINE_STAGES.map((stage) => ({
  value: stage.key,
  label: stage.label,
  dot: STAGE_TONES[stage.key].dot,
}));

const CHIP = "inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-[10.5px] font-semibold";

function ExternalIcon() {
  return (
    <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.6}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />
    </svg>
  );
}

function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      aria-label={copied ? "Email copied" : `Copy ${email}`}
      title={copied ? "Copied" : "Copy email"}
      onClick={() => {
        void navigator.clipboard?.writeText(email).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
      className="grid h-5 w-5 shrink-0 place-content-center rounded text-foreground/35 transition hover:bg-secondary hover:text-foreground/70"
    >
      {copied ? (
        <svg className="h-3 w-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 15V5a1 1 0 011-1h10" />
        </svg>
      )}
    </button>
  );
}

function ApplicationListRow({
  candidate,
  canManage,
  onStatusChange,
  onDelete,
}: {
  candidate: ApplicationRow;
  canManage: boolean;
  onStatusChange: (candidateId: string, jobId: string, stage: PipelineStage) => void;
  onDelete?: (candidate: ApplicationRow) => void;
}) {
  const profileHref = `/dashboard/candidates/${candidate.id}?from=applications`;
  const stage = stageMeta(candidate.status);

  return (
    <tr className="transition hover:bg-secondary/40">
      <td className="py-3 pl-5 pr-3">
        <div className="flex items-center gap-3">
          <span
            className={`grid h-8 w-8 shrink-0 place-content-center rounded-full text-[11px] font-bold ${candidate.avatarColor}`}
          >
            {candidate.initials}
          </span>
          <div className="min-w-0">
            <Link
              href={profileHref}
              className="block truncate text-[13px] font-bold text-foreground transition hover:text-[#7c3aed]"
            >
              {candidate.name}
            </Link>
            <div className="flex min-w-0 items-center gap-1">
              <p className="truncate text-[11px] text-foreground/45">{candidate.email}</p>
              {candidate.email && <CopyEmailButton email={candidate.email} />}
            </div>
            <p className="truncate text-[11px] font-medium text-foreground/55 md:hidden">
              {candidate.jobTitle}
            </p>
          </div>
        </div>
      </td>

      <td className="hidden px-3 py-3 md:table-cell">
        <p className="truncate text-[13px] font-bold text-foreground">{candidate.jobTitle}</p>
        <p className="truncate text-[11px] text-foreground/45">{candidate.jobTeam}</p>
      </td>

      <td className="px-3 py-3">
        {canManage ? (
          <PillSelect
            value={candidate.status}
            options={STAGE_OPTIONS}
            onChange={(next) => onStatusChange(candidate.id, candidate.jobId, next)}
            ariaLabel={`Stage for ${candidate.name}`}
            align="center"
            buttonClassName={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition hover:brightness-95 ${stagePill(candidate.status)}`}
          />
        ) : (
          <span
            className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold ${stagePill(candidate.status)}`}
          >
            {stage?.label ?? candidate.status}
          </span>
        )}
      </td>

      <td className="hidden px-3 py-3 lg:table-cell">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${
            candidate.source === "manual"
              ? "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200"
              : "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200"
          }`}
        >
          {candidate.source === "manual" ? "Added" : "Applied"}
        </span>
      </td>

      <td className="hidden px-3 py-3 lg:table-cell">
        <p className="whitespace-nowrap text-[13px] font-semibold text-foreground/85">
          {formatShortDate(candidate.createdAt)}
        </p>
        <p className="text-[11px] text-foreground/45">{shortAgo(candidate.appliedAgo, false)}</p>
      </td>

      <td className="hidden px-3 py-3 lg:table-cell">
        <div className="flex flex-wrap items-center gap-1.5">
          {candidate.matchScore != null && (
            <span className={`${CHIP} bg-lime-200/80 text-lime-900 dark:bg-lime-500/20 dark:text-lime-200`}>
              Match: {candidate.matchScore}%
            </span>
          )}
          {candidate.yearsExperience != null && (
            <span className={`${CHIP} bg-violet-200/70 text-violet-900 dark:bg-violet-500/20 dark:text-violet-200`}>
              {candidate.yearsExperience} Year Exp
            </span>
          )}
          <Link
            href={profileHref}
            className={`${CHIP} bg-sky-200/70 text-sky-900 transition hover:brightness-95 dark:bg-sky-500/20 dark:text-sky-200`}
          >
            Details
            <ExternalIcon />
          </Link>
          {candidate.resumeUrl && (
            <a
              href={candidate.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className={`${CHIP} bg-fuchsia-200/70 text-fuchsia-900 transition hover:brightness-95 dark:bg-fuchsia-500/20 dark:text-fuchsia-200`}
            >
              CV
              <ExternalIcon />
            </a>
          )}
        </div>
      </td>

      <td className="py-3 pl-3 pr-5 text-right">
        {canManage && onDelete ? (
          <button
            type="button"
            onClick={() => onDelete(candidate)}
            aria-label={`Delete application from ${candidate.name}`}
            className="inline-flex h-7 items-center gap-1 rounded-full bg-foreground/60 px-3 text-[11px] font-semibold text-background transition hover:bg-destructive hover:text-white"
          >
            Delete
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
              <circle cx="12" cy="12" r="9" />
              <path strokeLinecap="round" d="M9.5 9.5l5 5m0-5l-5 5" />
            </svg>
          </button>
        ) : (
          <Link
            href={profileHref}
            className="inline-flex h-7 items-center rounded-full bg-secondary px-3 text-[11px] font-semibold text-foreground/70 transition hover:text-foreground lg:hidden"
          >
            View
          </Link>
        )}
      </td>
    </tr>
  );
}

export function ApplicationsListToolbar({
  search,
  onSearchChange,
  stageFilter,
  onStageFilterChange,
  jobFilter,
  onJobFilterChange,
  sort,
  onSortChange,
  jobs,
  resultCount,
  totalCount,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  stageFilter: PipelineStage | "all";
  onStageFilterChange: (value: PipelineStage | "all") => void;
  jobFilter: string;
  onJobFilterChange: (value: string) => void;
  sort: SortKey;
  onSortChange: (value: SortKey) => void;
  jobs: { id: string; title: string }[];
  resultCount: number;
  totalCount: number;
}) {
  const stageOptions: PillOption<PipelineStage | "all">[] = [
    { value: "all", label: "All stages" },
    ...STAGE_OPTIONS,
  ];
  const jobOptions: PillOption<string>[] = [
    { value: "all", label: "All positions" },
    ...jobs.map((job) => ({ value: job.id, label: job.title })),
  ];
  const sortOptions: PillOption<SortKey>[] = [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "name", label: "Name A–Z" },
    { value: "stage", label: "By stage" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {(search || stageFilter !== "all" || jobFilter !== "all") && (
        <span className="mr-1 text-xs text-foreground/45">
          {resultCount} of {totalCount}
        </span>
      )}

      <div className="relative">
        <svg
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search candidates..."
          aria-label="Search candidates"
          className="h-[38px] w-56 rounded-full border border-border/60 bg-surface pl-10 pr-4 text-[13px] text-foreground outline-none transition placeholder:text-foreground/40 focus:border-[#8b5cf6]/50 focus:ring-2 focus:ring-[#8b5cf6]/15 sm:w-64"
        />
      </div>

      <PillSelect
        value={stageFilter}
        options={stageOptions}
        onChange={onStageFilterChange}
        ariaLabel="Filter by stage"
      />
      <PillSelect
        value={jobFilter}
        options={jobOptions}
        onChange={onJobFilterChange}
        ariaLabel="Filter by position"
        className="hidden sm:inline-flex"
      />
      <PillSelect value={sort} options={sortOptions} onChange={onSortChange} ariaLabel="Sort applications" />
    </div>
  );
}

export function ApplicationsListView({
  pipelines,
  canManage,
  search,
  stageFilter,
  jobFilter,
  sort,
  onStatusChange,
  onDelete,
}: {
  pipelines: JobPipeline[];
  canManage: boolean;
  search: string;
  stageFilter: PipelineStage | "all";
  jobFilter: string;
  sort: SortKey;
  onStatusChange: (candidateId: string, jobId: string, stage: PipelineStage) => void;
  onDelete?: (candidate: ApplicationRow) => void;
}) {
  const allRows = useMemo(() => flattenPipelines(pipelines), [pipelines]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = allRows.filter((row) => {
      if (stageFilter !== "all" && row.status !== stageFilter) return false;
      if (jobFilter !== "all" && row.jobId !== jobFilter) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.jobTitle.toLowerCase().includes(q) ||
        row.jobTeam.toLowerCase().includes(q)
      );
    });
    return sortRows(filtered, sort);
  }, [allRows, search, stageFilter, jobFilter, sort]);

  if (allRows.length === 0) {
    return (
      <div className="rounded-[20px] border border-border/60 bg-surface p-12 text-center">
        <p className="text-sm font-medium text-foreground/50">No applications yet</p>
        <p className="mt-1 text-xs text-foreground/40">
          Publish a job and share the application link to start receiving candidates.
        </p>
      </div>
    );
  }

  if (filteredRows.length === 0) {
    return (
      <div className="rounded-[20px] border border-border/60 bg-surface p-12 text-center">
        <p className="text-sm font-medium text-foreground/50">No matching applications</p>
        <p className="mt-1 text-xs text-foreground/40">Try adjusting your search or filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[20px] border border-border/60 bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="text-[11.5px] font-semibold text-foreground/50">
              <th className="pb-2 pl-5 pr-3 pt-4 font-semibold">Candidate</th>
              <th className="hidden px-3 pb-2 pt-4 font-semibold md:table-cell">Position</th>
              <th className="px-3 pb-2 pt-4 font-semibold uppercase tracking-wide">Stage</th>
              <th className="hidden px-3 pb-2 pt-4 font-semibold lg:table-cell">Source</th>
              <th className="hidden px-3 pb-2 pt-4 font-semibold lg:table-cell">Applied</th>
              <th className="hidden px-3 pb-2 pt-4 font-semibold lg:table-cell">Information</th>
              <th className="pb-2 pl-3 pr-5 pt-4">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="[&_tr]:animate-fade-up">
            {filteredRows.map((row) => (
              <ApplicationListRow
                key={row.id}
                candidate={row}
                canManage={canManage}
                onStatusChange={onStatusChange}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
      <div className="h-2" aria-hidden />
    </div>
  );
}

export type { SortKey };
