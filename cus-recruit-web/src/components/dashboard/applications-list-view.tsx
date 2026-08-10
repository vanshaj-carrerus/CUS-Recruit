"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { PIPELINE_STAGES, type PipelineStage } from "@/lib/stages";
import { formatShortDate } from "@/lib/time";
import type { JobPipeline, PipelineCandidate } from "@/lib/types";
import { inputClass } from "@/lib/ui";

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
  return (
    PIPELINE_STAGES.find((stage) => stage.key === status) ?? {
      key: status,
      label: status,
      color: "bg-muted text-foreground/60",
    }
  );
}

function sourceLabel(source: ApplicationRow["source"]) {
  return source === "manual" ? "Added" : "Applied";
}

function sourceBadgeClass(source: ApplicationRow["source"]) {
  return source === "manual"
    ? "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"
    : "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300";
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

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-3.5 w-3.5 text-foreground/35 transition-transform ${open ? "rotate-180" : ""}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function StageSelect({
  value,
  onChange,
  disabled,
}: {
  value: PipelineStage;
  onChange: (stage: PipelineStage) => void;
  disabled?: boolean;
}) {
  const stage = stageMeta(value);

  return (
    <div className="inline-flex" onClick={(e) => e.stopPropagation()}>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as PipelineStage)}
        className={`cursor-pointer rounded-full py-0.5 pl-2.5 pr-2 text-xs font-semibold transition hover:ring-2 hover:ring-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:cursor-default disabled:opacity-80 ${stage.color}`}
        aria-label="Change pipeline stage"
      >
        {PIPELINE_STAGES.map((item) => (
          <option key={item.key} value={item.key}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function RowActionsMenu({
  candidate,
  canManage,
  onStatusChange,
  onDelete,
}: {
  candidate: ApplicationRow;
  canManage: boolean;
  onStatusChange: (stage: PipelineStage) => void;
  onDelete?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [stageOpen, setStageOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
        setStageOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <div
      ref={menuRef}
      className="relative"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label={`Actions for ${candidate.name}`}
        aria-expanded={open}
        onClick={() => {
          setOpen((prev) => !prev);
          setStageOpen(false);
        }}
        className="grid h-8 w-8 place-content-center rounded-lg text-foreground/40 transition hover:bg-muted hover:text-foreground"
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-1 w-48 overflow-hidden rounded-xl border border-border bg-surface py-1 shadow-[0_12px_40px_-12px_rgba(var(--shadow-color),0.25)]">
          <Link
            href={`/dashboard/candidates/${candidate.id}?from=applications`}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-foreground/75 transition hover:bg-muted hover:text-foreground"
            onClick={() => setOpen(false)}
          >
            <svg className="h-4 w-4 text-foreground/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            View profile
          </Link>

          {candidate.resumeUrl && (
            <a
              href={candidate.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-foreground/75 transition hover:bg-muted hover:text-foreground"
              onClick={() => setOpen(false)}
            >
              <svg className="h-4 w-4 text-foreground/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Open resume
            </a>
          )}

          {candidate.email && (
            <button
              type="button"
              className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-foreground/75 transition hover:bg-muted hover:text-foreground"
              onClick={() => {
                void navigator.clipboard.writeText(candidate.email);
                setOpen(false);
              }}
            >
              <svg className="h-4 w-4 text-foreground/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy email
            </button>
          )}

          {canManage && (
            <>
              <div className="my-1 border-t border-border/80" />
              <div className="relative">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm text-foreground/75 transition hover:bg-muted hover:text-foreground"
                  onClick={() => setStageOpen((prev) => !prev)}
                >
                  <span className="flex items-center gap-2.5">
                    <svg className="h-4 w-4 text-foreground/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                    Move to stage
                  </span>
                  <ChevronIcon open={stageOpen} />
                </button>
                {stageOpen && (
                  <div className="border-t border-border/60 bg-muted/30 py-1">
                    {PIPELINE_STAGES.map((stage) => (
                      <button
                        key={stage.key}
                        type="button"
                        disabled={stage.key === candidate.status}
                        className={`flex w-full items-center gap-2 px-4 py-1.5 text-left text-xs font-medium transition hover:bg-muted disabled:cursor-default disabled:opacity-40 ${
                          stage.key === candidate.status ? "text-primary" : "text-foreground/70"
                        }`}
                        onClick={() => {
                          onStatusChange(stage.key);
                          setOpen(false);
                          setStageOpen(false);
                        }}
                      >
                        <span className={`h-2 w-2 rounded-full ${stage.color.split(" ")[0]}`} />
                        {stage.label}
                        {stage.key === candidate.status && (
                          <span className="ml-auto text-[10px] text-primary">Current</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {onDelete ? (
                <>
                  <div className="my-1 border-t border-border/80" />
                  <button
                    type="button"
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-destructive transition hover:bg-destructive/5"
                    onClick={() => {
                      onDelete();
                      setOpen(false);
                      setStageOpen(false);
                    }}
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete application
                  </button>
                </>
              ) : null}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function ApplicationListRow({
  candidate,
  index,
  canManage,
  onStatusChange,
  onDelete,
}: {
  candidate: ApplicationRow;
  index: number;
  canManage: boolean;
  onStatusChange: (candidateId: string, jobId: string, stage: PipelineStage) => void;
  onDelete?: (candidate: ApplicationRow) => void;
}) {
  const profileHref = `/dashboard/candidates/${candidate.id}?from=applications`;

  return (
    <tr
      className="group border-b border-border/60 transition last:border-0 hover:bg-muted/35"
      style={{ animationDelay: `${Math.min(index, 12) * 30}ms` }}
    >
      <td className="relative px-4 py-3.5">
        <span className="absolute inset-y-0 left-0 w-0.5 scale-y-0 bg-primary transition-transform duration-200 group-hover:scale-y-100" />
        <Link href={profileHref} className="flex items-center gap-3">
          <span
            className={`grid h-10 w-10 shrink-0 place-content-center rounded-full text-xs font-bold ring-2 ring-transparent transition group-hover:ring-primary/15 ${candidate.avatarColor}`}
          >
            {candidate.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground transition group-hover:text-primary">
              {candidate.name}
            </p>
            <p className="truncate text-xs text-foreground/45">{candidate.email}</p>
            <p className="mt-0.5 truncate text-xs font-medium text-foreground/50 md:hidden">
              {candidate.jobTitle}
            </p>
          </div>
        </Link>
      </td>

      <td className="hidden px-3 py-3.5 md:table-cell">
        <Link href={profileHref} className="flex items-center gap-2.5">
          <span
            className={`grid h-7 w-7 shrink-0 place-content-center rounded-lg text-[10px] font-bold ${candidate.jobColor}`}
          >
            {candidate.jobInitials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{candidate.jobTitle}</p>
            <p className="truncate text-xs text-foreground/40">{candidate.jobTeam}</p>
          </div>
        </Link>
      </td>

      <td className="px-3 py-3.5">
        {canManage ? (
          <StageSelect
            value={candidate.status}
            onChange={(stage) => onStatusChange(candidate.id, candidate.jobId, stage)}
          />
        ) : (
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${stageMeta(candidate.status).color}`}
          >
            {stageMeta(candidate.status).label}
          </span>
        )}
      </td>

      <td className="hidden px-3 py-3.5 lg:table-cell">
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${sourceBadgeClass(candidate.source)}`}
        >
          {sourceLabel(candidate.source)}
        </span>
      </td>

      <td className="hidden px-3 py-3.5 lg:table-cell">
        <div className="text-sm text-foreground/60">
          <span className="font-medium text-foreground/75">
            {formatShortDate(candidate.createdAt)}
          </span>
          <p className="mt-0.5 text-xs text-foreground/40">{candidate.appliedAgo}</p>
        </div>
      </td>

      <td className="hidden px-3 py-3.5 xl:table-cell">
        <div className="flex flex-wrap gap-1">
          {candidate.matchScore != null && (
            <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-primary">
              {candidate.matchScore}%
            </span>
          )}
          {candidate.yearsExperience != null && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground/55">
              {candidate.yearsExperience}y exp
            </span>
          )}
          {candidate.education && (
            <span className="max-w-[120px] truncate rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground/55">
              {candidate.education}
            </span>
          )}
          {candidate.resumeUrl && (
            <a
              href={candidate.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-primary transition hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              CV
            </a>
          )}
        </div>
      </td>

      <td className="px-3 py-3.5">
        <div className="flex justify-end opacity-100 transition md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
          <RowActionsMenu
            candidate={candidate}
            canManage={canManage}
            onStatusChange={(stage) => onStatusChange(candidate.id, candidate.jobId, stage)}
            onDelete={onDelete ? () => onDelete(candidate) : undefined}
          />
        </div>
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
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/35"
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
          placeholder="Search candidates…"
          className={`${inputClass} w-52 py-2 pl-9 pr-3 sm:w-60`}
        />
      </div>

      <select
        value={stageFilter}
        onChange={(e) => onStageFilterChange(e.target.value as PipelineStage | "all")}
        className="rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground outline-none transition focus:border-primary/50"
      >
        <option value="all">All stages</option>
        {PIPELINE_STAGES.map((stage) => (
          <option key={stage.key} value={stage.key}>
            {stage.label}
          </option>
        ))}
      </select>

      <select
        value={jobFilter}
        onChange={(e) => onJobFilterChange(e.target.value)}
        className="hidden rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground outline-none transition focus:border-primary/50 sm:block"
      >
        <option value="all">All positions</option>
        {jobs.map((job) => (
          <option key={job.id} value={job.id}>
            {job.title}
          </option>
        ))}
      </select>

      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortKey)}
        className="rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground outline-none transition focus:border-primary/50"
      >
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="name">Name A–Z</option>
        <option value="stage">By stage</option>
      </select>

      {(search || stageFilter !== "all" || jobFilter !== "all") && (
        <span className="text-xs text-foreground/40">
          {resultCount} of {totalCount}
        </span>
      )}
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
      <div className="surface-card rounded-xl border border-border p-12 text-center">
        <div className="mx-auto grid h-14 w-14 place-content-center rounded-2xl bg-muted">
          <svg className="h-7 w-7 text-foreground/25" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <p className="mt-4 text-sm font-medium text-foreground/50">No applications yet</p>
        <p className="mt-1 text-xs text-foreground/40">
          Publish a job and share the application link to start receiving candidates.
        </p>
      </div>
    );
  }

  if (filteredRows.length === 0) {
    return (
      <div className="surface-card rounded-xl border border-border p-12 text-center">
        <p className="text-sm font-medium text-foreground/50">No matching applications</p>
        <p className="mt-1 text-xs text-foreground/40">
          Try adjusting your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="surface-card overflow-hidden rounded-xl border border-border shadow-[0_1px_3px_rgba(var(--shadow-color),0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
              <th className="px-4 py-3 font-semibold">Candidate</th>
              <th className="hidden px-3 py-3 font-semibold md:table-cell">Position</th>
              <th className="px-3 py-3 font-semibold">Stage</th>
              <th className="hidden px-3 py-3 font-semibold lg:table-cell">Source</th>
              <th className="hidden px-3 py-3 font-semibold lg:table-cell">Applied</th>
              <th className="hidden px-3 py-3 font-semibold xl:table-cell">Details</th>
              <th className="w-[52px] px-3 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="[&_tr]:animate-fade-up">
            {filteredRows.map((row, index) => (
              <ApplicationListRow
                key={row.id}
                candidate={row}
                index={index}
                canManage={canManage}
                onStatusChange={onStatusChange}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-2.5">
        <p className="text-xs text-foreground/45">
          Showing <span className="font-semibold text-foreground/65">{filteredRows.length}</span>{" "}
          {filteredRows.length === 1 ? "application" : "applications"}
        </p>
        <div className="hidden items-center gap-2 sm:flex">
          {PIPELINE_STAGES.map((stage) => {
            const count = filteredRows.filter((row) => row.status === stage.key).length;
            if (count === 0) return null;
            return (
              <span
                key={stage.key}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${stage.color}`}
              >
                {stage.label}
                <span className="opacity-70">{count}</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export type { SortKey };
