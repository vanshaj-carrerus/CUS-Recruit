"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

import { redirectIfDeactivated } from "@/lib/api-auth";
import { PIPELINE_STAGES, PRIMARY_PIPELINE_STAGES, getNextPipelineStage, type PipelineStage } from "@/lib/stages";
import { formatRelativeTime, formatShortDate } from "@/lib/time";
import type { Candidate, Job } from "@/lib/types";
import { btnGhost, btnPrimary, btnSecondary } from "@/lib/ui";

const AVATAR_COLORS = [
  "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  "bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300",
];

type ActivityTab = "activity" | "details" | "files";

export type CandidateNavItem = {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function colorFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash + name.charCodeAt(i) * (i + 1)) % AVATAR_COLORS.length;
  }
  return AVATAR_COLORS[hash];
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

function sourceLabel(source: Candidate["source"]) {
  return source === "manual" ? "Added by admin" : "Applied";
}

function sourceBadgeClass(source: Candidate["source"]) {
  return source === "manual"
    ? "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"
    : "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300";
}

function formatValue(value: unknown): string {
  if (value == null || value === "") return "Empty";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "Empty";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function DetailField({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-content-center text-foreground/35">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="sr-only">{label}</p>
        <div className="text-sm text-foreground/80">{children}</div>
      </div>
    </div>
  );
}

function EmptyValue() {
  return <span className="text-foreground/35">Empty</span>;
}

export function CandidateDetailModal({
  open,
  candidateId,
  candidates,
  onClose,
  onNavigate,
  onStatusChange,
}: {
  open: boolean;
  candidateId: string | null;
  candidates: CandidateNavItem[];
  onClose: () => void;
  onNavigate: (id: string) => void;
  onStatusChange?: (id: string, status: PipelineStage) => Promise<void>;
}) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<ActivityTab>("activity");
  const [isUpdating, setIsUpdating] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(true);

  const index = useMemo(
    () => candidates.findIndex((item) => item.id === candidateId),
    [candidates, candidateId],
  );

  const load = useCallback(async () => {
    if (!candidateId) return;
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/candidates/${candidateId}`);
      const data = (await response.json()) as {
        candidate?: Candidate;
        job?: Job | null;
        message?: string;
      };

      if (!response.ok) {
        if (redirectIfDeactivated(response, data, router.replace)) return;
        throw new Error(data.message ?? "Failed to load candidate.");
      }

      setCandidate(data.candidate ?? null);
      setJob(data.job ?? null);
    } catch (err) {
      setCandidate(null);
      setJob(null);
      setError(err instanceof Error ? err.message : "Failed to load candidate.");
    } finally {
      setIsLoading(false);
    }
  }, [candidateId, router]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || !candidateId) return;
    setTab("activity");
    setDetailsOpen(true);
    void load();
  }, [open, candidateId, load]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && index > 0) onNavigate(candidates[index - 1].id);
      if (e.key === "ArrowRight" && index >= 0 && index < candidates.length - 1) {
        onNavigate(candidates[index + 1].id);
      }
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose, onNavigate, candidates, index]);

  const initials = candidate ? getInitials(candidate.name) : "";
  const avatarColor = candidate ? colorFor(candidate.name) : "";
  const stage = candidate ? stageMeta(candidate.status) : null;

  const phoneDisplay = candidate
    ? [candidate.phoneCountryCode, candidate.phone].filter(Boolean).join(" ").trim()
    : "";

  const activityItems = useMemo(() => {
    if (!candidate) return [];
    const items: { id: string; title: string; detail: string; when: string }[] = [
      {
        id: "created",
        title:
          candidate.source === "manual"
            ? "Candidate added by admin"
            : "Candidate applied",
        detail: job
          ? `${candidate.source === "manual" ? "Sourced to" : "Applied to"} ${job.title}`
          : "Recorded in your pipeline",
        when: formatRelativeTime(candidate.createdAt),
      },
    ];

    if (candidate.notes) {
      items.push({
        id: "notes",
        title: "Internal note added",
        detail: candidate.notes,
        when: formatRelativeTime(candidate.createdAt),
      });
    }

    if (candidate.resumeUrl) {
      items.push({
        id: "resume",
        title: "Resume uploaded",
        detail: "CV / resume is available on this profile",
        when: formatRelativeTime(candidate.createdAt),
      });
    }

    items.push({
      id: "status",
      title: `Currently in ${stageMeta(candidate.status).label}`,
      detail: `Source: ${sourceLabel(candidate.source)}`,
      when: "Now",
    });

    return items;
  }, [candidate, job]);

  const handleStageChange = async (status: PipelineStage) => {
    if (!candidate || !onStatusChange || status === candidate.status) return;
    setIsUpdating(true);
    try {
      await onStatusChange(candidate.id, status);
      setCandidate((prev) => (prev ? { ...prev, status } : prev));
    } finally {
      setIsUpdating(false);
    }
  };

  if (!open || !mounted || !candidateId) return null;

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-stretch justify-center sm:items-center sm:px-4 sm:py-6">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/50 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Candidate details"
        className="relative z-10 flex h-full w-full flex-col overflow-hidden bg-surface shadow-2xl sm:h-[min(92vh,880px)] sm:max-w-6xl sm:rounded-2xl sm:border sm:border-border"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={index <= 0}
              onClick={() => index > 0 && onNavigate(candidates[index - 1].id)}
              className="grid h-8 w-8 place-content-center rounded-lg text-foreground/50 transition hover:bg-muted disabled:opacity-30"
              aria-label="Previous candidate"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-sm font-medium text-foreground/55">
              {index >= 0 ? `${index + 1} of ${candidates.length}` : "—"}
            </span>
            <button
              type="button"
              disabled={index < 0 || index >= candidates.length - 1}
              onClick={() =>
                index >= 0 &&
                index < candidates.length - 1 &&
                onNavigate(candidates[index + 1].id)
              }
              className="grid h-8 w-8 place-content-center rounded-lg text-foreground/50 transition hover:bg-muted disabled:opacity-30"
              aria-label="Next candidate"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onClose}
              className="grid h-9 w-9 place-content-center rounded-lg text-foreground/50 transition hover:bg-muted hover:text-foreground"
              aria-label="Close"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid flex-1 place-content-center gap-3 p-8">
            <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
            <div className="h-4 w-64 animate-pulse rounded bg-muted/70" />
          </div>
        ) : error || !candidate ? (
          <div className="grid flex-1 place-content-center p-8 text-center">
            <p className="text-sm font-medium text-foreground/70">
              {error || "Candidate not found."}
            </p>
            <button type="button" onClick={onClose} className={`${btnSecondary} mt-4`}>
              Close
            </button>
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            {/* Left column */}
            <div className="overflow-y-auto border-b border-border p-5 sm:p-6 lg:border-b-0 lg:border-r">
              <div className="flex items-start gap-4">
                <span
                  className={`grid h-16 w-16 shrink-0 place-content-center rounded-full text-lg font-bold ${avatarColor}`}
                >
                  {initials}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                    {candidate.name}
                  </h2>
                  <p className="mt-1 text-sm text-foreground/55">
                    {job ? `${job.title}${job.team ? ` · ${job.team}` : ""}` : "No job linked"}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${sourceBadgeClass(candidate.source)}`}
                    >
                      {sourceLabel(candidate.source)}
                    </span>
                    {stage && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${stage.color}`}
                      >
                        {stage.label}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setDetailsOpen((v) => !v)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <h3 className="text-sm font-semibold text-foreground">Candidate details</h3>
                  <svg
                    className={`h-4 w-4 text-foreground/40 transition ${detailsOpen ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {detailsOpen && (
                  <div className="mt-2 divide-y divide-border/60">
                    <DetailField
                      label="Email"
                      icon={
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      }
                    >
                      <a href={`mailto:${candidate.email}`} className="text-primary hover:underline">
                        {candidate.email}
                      </a>
                    </DetailField>
                    <DetailField
                      label="Phone"
                      icon={
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      }
                    >
                      {phoneDisplay || <EmptyValue />}
                    </DetailField>
                    <DetailField
                      label="LinkedIn"
                      icon={
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                      }
                    >
                      {candidate.linkedinUrl ? (
                        <a
                          href={candidate.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="break-all text-primary hover:underline"
                        >
                          {candidate.linkedinUrl}
                        </a>
                      ) : (
                        <EmptyValue />
                      )}
                    </DetailField>
                    <DetailField
                      label="Location"
                      icon={
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      }
                    >
                      {candidate.preferredLocations?.length ? (
                        <div className="flex flex-wrap gap-1.5">
                          {candidate.preferredLocations.map((loc) => (
                            <span
                              key={loc}
                              className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-primary"
                            >
                              {loc}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <EmptyValue />
                      )}
                    </DetailField>
                    <DetailField
                      label="Expected salary"
                      icon={
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                        </svg>
                      }
                    >
                      {candidate.expectedSalary != null
                        ? `${candidate.salaryCurrency || ""} ${candidate.expectedSalary.toLocaleString()}`.trim()
                        : <EmptyValue />}
                    </DetailField>
                    <DetailField
                      label="Experience"
                      icon={
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      }
                    >
                      {candidate.yearsExperience != null
                        ? `${candidate.yearsExperience} years`
                        : <EmptyValue />}
                    </DetailField>
                    <DetailField
                      label="Education"
                      icon={
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                        </svg>
                      }
                    >
                      {candidate.education || <EmptyValue />}
                    </DetailField>
                  </div>
                )}
              </div>

              {job && (
                <div className="mt-6 rounded-xl border border-border bg-muted/40 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{job.title}</p>
                      <p className="mt-1 text-xs text-foreground/50">
                        {candidate.source === "manual" ? "Added" : "Applied"} on{" "}
                        {formatShortDate(candidate.createdAt)}
                        {job.team ? ` · ${job.team}` : ""}
                      </p>
                    </div>
                    <select
                      value={candidate.status}
                      disabled={isUpdating || !onStatusChange}
                      onChange={(e) =>
                        void handleStageChange(e.target.value as PipelineStage)
                      }
                      className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                    >
                      {PIPELINE_STAGES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-4 flex gap-1">
                    {PRIMARY_PIPELINE_STAGES.map((s, i) => {
                      const currentIdx = PRIMARY_PIPELINE_STAGES.findIndex(
                        (x) => x.key === candidate.status,
                      );
                      const filled = currentIdx >= 0 && i <= currentIdx;
                      return (
                        <div
                          key={s.key}
                          className={`h-1.5 flex-1 rounded-full ${
                            filled ? "bg-primary" : "bg-border"
                          }`}
                          title={s.label}
                        />
                      );
                    })}
                  </div>

                  {(candidate.education || candidate.preferredLocations?.length) && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {candidate.education && (
                        <span className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-medium text-foreground/55">
                          {candidate.education}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {(candidate.coverLetter || candidate.notes) && (
                <div className="mt-6 space-y-4">
                  {candidate.coverLetter && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/40">
                        Cover letter
                      </h4>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/75">
                        {candidate.coverLetter}
                      </p>
                    </div>
                  )}
                  {candidate.notes && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/40">
                        Internal notes
                      </h4>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/75">
                        {candidate.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right column */}
            <div className="flex min-h-0 flex-col bg-muted/20">
              <div className="shrink-0 border-b border-border px-4 pt-3 sm:px-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">Activity</h3>
                </div>
                <div className="mt-3 flex gap-4 overflow-x-auto">
                  {(
                    [
                      ["activity", "Activity"],
                      ["details", "Details"],
                      ["files", "Files"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTab(key)}
                      className={`shrink-0 border-b-2 pb-2.5 text-sm font-medium transition ${
                        tab === key
                          ? "border-primary text-primary"
                          : "border-transparent text-foreground/45 hover:text-foreground/70"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-5">
                {tab === "activity" && (
                  <ul className="space-y-4">
                    {activityItems.map((item) => (
                      <li key={item.id} className="flex gap-3">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-sm font-medium text-foreground">{item.title}</p>
                            <span className="shrink-0 text-[11px] text-foreground/40">
                              {item.when}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-foreground/55">
                            {item.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {tab === "details" && (
                  <dl className="space-y-3 text-sm">
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-foreground/40">
                        Work authorized
                      </dt>
                      <dd className="mt-1 text-foreground/75">
                        {formatValue(candidate.workAuthorized)}
                      </dd>
                    </div>
                    {Object.entries(candidate.screeningAnswers ?? {}).map(([key, value]) => (
                      <div key={key}>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-foreground/40">
                          {key}
                        </dt>
                        <dd className="mt-1 text-foreground/75">{formatValue(value)}</dd>
                      </div>
                    ))}
                    {Object.keys(candidate.screeningAnswers ?? {}).length === 0 &&
                      candidate.workAuthorized == null && (
                        <p className="text-sm text-foreground/45">No extra details recorded.</p>
                      )}
                  </dl>
                )}

                {tab === "files" && (
                  <div className="space-y-3">
                    {candidate.resumeUrl ? (
                      <a
                        href={candidate.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-primary transition hover:border-primary/30"
                      >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        View resume / CV
                      </a>
                    ) : (
                      <p className="text-sm text-foreground/45">No resume uploaded.</p>
                    )}
                    {candidate.additionalFileUrls?.map((url) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-primary transition hover:border-primary/30"
                      >
                        {url.split("/").pop() || url}
                      </a>
                    ))}
                    {candidate.videoUrl && (
                      <a
                        href={candidate.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-primary transition hover:border-primary/30"
                      >
                        Open video
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Bottom action bar */}
        {candidate && !isLoading && !error && (
          <div className="shrink-0 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:px-5">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-1 sm:gap-2">
              {onStatusChange &&
                (() => {
                  const next = getNextPipelineStage(candidate.status);
                  if (!next) return null;
                  const nextLabel =
                    PIPELINE_STAGES.find((stage) => stage.key === next)?.label ?? next;
                  return (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => void handleStageChange(next)}
                      className={`${btnPrimary} text-xs`}
                    >
                      Next stage · {nextLabel}
                    </button>
                  );
                })()}
              {candidate.resumeUrl && (
                <a
                  href={candidate.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`${btnSecondary} text-xs`}
                >
                  Resume
                </a>
              )}
              <a href={`mailto:${candidate.email}`} className={`${btnGhost} text-xs`}>
                Message
              </a>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
