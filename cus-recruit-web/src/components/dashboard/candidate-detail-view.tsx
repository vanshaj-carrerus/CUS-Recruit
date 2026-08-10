"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { ScheduleInterviewModal } from "@/components/dashboard/schedule-interview-modal";
import {
  SendCandidateEmailModal,
  type SendCandidateEmailPayload,
} from "@/components/dashboard/send-candidate-email-modal";
import { PageHeader } from "@/components/ui/page-header";
import { useInterviewScheduler } from "@/hooks/use-interview-scheduler";
import { useSession } from "@/hooks/use-session";
import { redirectIfDeactivated } from "@/lib/api-auth";
import { buildInviteMailto } from "@/lib/interview-invite";
import { formatExpectedSalary } from "@/lib/job-settings";
import { PIPELINE_STAGES } from "@/lib/stages";
import { formatRelativeTime, formatShortDate } from "@/lib/time";
import type { Candidate, Job } from "@/lib/types";
import { btnPrimary, btnSecondary } from "@/lib/ui";

const AVATAR_COLORS = [
  "bg-rose-100 text-rose-600",
  "bg-amber-100 text-amber-600",
  "bg-sky-100 text-sky-600",
  "bg-violet-100 text-violet-600",
  "bg-emerald-100 text-emerald-600",
  "bg-pink-100 text-pink-600",
];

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

function stageLabel(status: string) {
  return PIPELINE_STAGES.find((stage) => stage.key === status)?.label ?? status;
}

function stageColor(status: string) {
  return (
    PIPELINE_STAGES.find((stage) => stage.key === status)?.color ??
    "bg-muted text-foreground/60"
  );
}

function formatValue(value: unknown): string {
  if (value == null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1 sm:grid-cols-[160px_1fr] sm:gap-4">
      <dt className="text-xs font-semibold uppercase tracking-wider text-foreground/40">
        {label}
      </dt>
      <dd className="text-sm text-foreground/80">{children}</dd>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="surface-card rounded-2xl border border-border p-6 sm:p-7">
      <h2 className="text-sm font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

export function CandidateDetailView({
  candidateId,
  backHref,
  backLabel,
}: {
  candidateId: string;
  backHref?: string;
  backLabel?: string;
}) {
  const router = useRouter();
  const { user, tenant, hasPermission } = useSession();
  const canManageApplications = hasPermission("applications.manage");
  const canScheduleInterviews = canManageApplications;
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isScoring, setIsScoring] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const {
    isOpen: scheduleOpen,
    isCreating: creatingInterview,
    error: interviewError,
    created: createdInterview,
    linkCopied,
    open: openSchedule,
    close: handleScheduleClose,
    submit: handleCreateInterview,
  } = useInterviewScheduler(candidateId);

  const load = useCallback(async () => {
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
      setError(
        err instanceof Error ? err.message : "Failed to load candidate.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [candidateId, router]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const initials = useMemo(
    () => (candidate ? getInitials(candidate.name) : ""),
    [candidate],
  );
  const avatarColor = useMemo(
    () => (candidate ? colorFor(candidate.name) : ""),
    [candidate],
  );

  const screeningEntries = useMemo(() => {
    if (!candidate) return [];
    return Object.entries(candidate.screeningAnswers ?? {});
  }, [candidate]);

  const resolvedBackHref =
    backHref ?? (job ? `/dashboard/jobs/${job.id}` : "/dashboard/applications");
  const resolvedBackLabel =
    backLabel ?? (job ? `Back to ${job.title}` : "Back to applications");

  const handleDelete = async () => {
    if (!candidate) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/candidates/${candidate.id}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as { message?: string };
      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to delete application.");
      }
      router.push(resolvedBackHref);
      router.refresh();
    } catch (err) {
      setToast(
        err instanceof Error ? err.message : "Failed to delete application.",
      );
      setConfirmDelete(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleScoreMatch = async () => {
    if (!candidate) return;
    setIsScoring(true);
    setToast(null);
    try {
      const response = await fetch(`/api/candidates/${candidate.id}/score`, {
        method: "POST",
      });
      const payload = (await response.json()) as {
        message?: string;
        candidate?: Candidate;
      };
      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to score application.");
      }
      if (payload.candidate) {
        setCandidate(payload.candidate);
      } else {
        await load();
      }
      setToast(
        payload.candidate?.matchScore != null
          ? `Match score updated to ${payload.candidate.matchScore}%.`
          : "Match score updated.",
      );
    } catch (err) {
      setToast(
        err instanceof Error ? err.message : "Failed to score application.",
      );
    } finally {
      setIsScoring(false);
    }
  };

  const handleSendEmail = async (data: SendCandidateEmailPayload) => {
    if (!candidate) return;
    setIsSendingEmail(true);
    setEmailError(null);
    try {
      const response = await fetch(`/api/candidates/${candidate.id}/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const payload = (await response.json()) as {
        message?: string;
        sent?: boolean;
      };
      if (redirectIfDeactivated(response, payload, router.replace)) return;
      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to send email.");
      }
      setEmailOpen(false);
      setToast(
        payload.sent === false
          ? "Email drafted (SMTP not configured — check server logs)."
          : `Email sent to ${data.to}.`,
      );
    } catch (err) {
      setEmailError(
        err instanceof Error ? err.message : "Failed to send email.",
      );
    } finally {
      setIsSendingEmail(false);
    }
  };

  if (isLoading) {
    return (
      <div className="animate-fade-up space-y-6">
        <div className="h-4 w-40 rounded bg-muted" />
        <div className="h-10 w-72 rounded bg-muted" />
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="h-64 rounded-2xl bg-muted/60" />
          <div className="h-64 rounded-2xl bg-muted/60" />
        </div>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="animate-fade-up space-y-6">
        <Link
          href={resolvedBackHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground/60 transition hover:text-primary"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
          {resolvedBackLabel}
        </Link>
        <div className="surface-card rounded-2xl border border-border p-8 text-center">
          <p className="text-sm font-medium text-foreground/70">
            {error || "Candidate not found."}
          </p>
        </div>
      </div>
    );
  }

  const phoneDisplay = [candidate.phoneCountryCode, candidate.phone]
    .filter(Boolean)
    .join(" ")
    .trim();

  return (
    <div className="animate-fade-up space-y-6">
      <Link
        href={resolvedBackHref}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground/60 transition hover:text-primary"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 19l-7-7 7-7"
          />
        </svg>
        {resolvedBackLabel}
      </Link>

      <PageHeader
        title={candidate.name}
        description={candidate.email}
        badge={
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${stageColor(candidate.status)}`}
          >
            {stageLabel(candidate.status)}
          </span>
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled
              aria-label="Chat with candidate"
              title="Chat — coming soon"
              className="grid h-9 w-9 place-content-center rounded-xl text-foreground/40 transition hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.75}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </button>

            {canScheduleInterviews && (
              <button
                type="button"
                disabled={creatingInterview}
                title="Schedule meeting"
                onClick={openSchedule}
                className={`${btnPrimary} text-xs`}
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.75}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                {creatingInterview ? "Creating meeting…" : "Meeting"}
              </button>
            )}

            {canManageApplications ? (
              <button
                type="button"
                title="Send email to candidate"
                onClick={() => {
                  setEmailError(null);
                  setEmailOpen(true);
                }}
                className={`${btnSecondary} text-xs`}
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.75}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                Send email
              </button>
            ) : null}

            {job ? (
              <Link
                href={`/dashboard/jobs/${job.id}`}
                className={`${btnSecondary} text-xs`}
              >
                View job pipeline
              </Link>
            ) : null}

            {canManageApplications ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="rounded-xl border border-destructive/25 bg-surface px-3.5 py-2 text-xs font-medium text-destructive transition hover:bg-destructive/5"
              >
                Delete
              </button>
            ) : null}
          </div>
        }
      />

      {toast && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-sm ${
            toast.toLowerCase().includes("fail") ||
            toast.toLowerCase().includes("could not")
              ? "border-destructive/30 bg-destructive/10 text-destructive"
              : "border-primary/20 bg-secondary text-primary"
          }`}
        >
          {toast}
        </div>
      )}

      <div className="surface-card rounded-2xl border border-border px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/40">
              Match score
            </p>
            {candidate.matchScore != null ? (
              <>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-primary">
                  {candidate.matchScore}%
                </p>
                {candidate.matchScoreReason ? (
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-foreground/55">
                    {candidate.matchScoreReason}
                  </p>
                ) : null}
              </>
            ) : (
              <p className="mt-1 text-sm text-foreground/50">
                Unscored — scoring runs right after apply. You can also score it
                manually.
              </p>
            )}
          </div>
          {canManageApplications ? (
            <button
              type="button"
              disabled={isScoring}
              onClick={() => void handleScoreMatch()}
              className={`${btnSecondary} text-xs`}
            >
              {isScoring
                ? "Scoring…"
                : candidate.matchScore != null
                  ? "Rescore"
                  : "Score now"}
            </button>
          ) : null}
        </div>
      </div>

      {interviewError && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
          {interviewError}
        </p>
      )}

      {createdInterview && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-2.5">
          <span className="text-sm font-semibold text-primary">
            {linkCopied ? "Meeting created · link copied" : "Meeting created"}
          </span>
          {createdInterview.joinUrl && (
            <>
              <a
                href={createdInterview.joinUrl}
                target="_blank"
                rel="noreferrer"
                title="Opens in new tab"
                className="text-sm font-medium text-primary underline decoration-primary/40 hover:decoration-primary"
              >
                Open lobby
              </a>
              <a
                href={buildInviteMailto(
                  candidate,
                  createdInterview.topic,
                  createdInterview.joinUrl,
                )}
                title="Email join link"
                className="text-sm font-medium text-primary underline decoration-primary/40 hover:decoration-primary"
              >
                Email link to candidate
              </a>
            </>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`grid h-12 w-12 place-content-center rounded-full text-sm font-bold ${avatarColor}`}
        >
          {initials}
        </span>
        <div className="text-sm text-foreground/55">
          <p>
            Applied {formatShortDate(candidate.createdAt)} ·{" "}
            {formatRelativeTime(candidate.createdAt)} ago
          </p>
          <p className="mt-0.5 capitalize">
            Source:{" "}
            {candidate.source === "manual" ? "Added manually" : "Application"}
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Candidate information">
          <dl className="space-y-4">
            <InfoRow label="Full name">{candidate.name}</InfoRow>
            {(candidate.firstName || candidate.lastName) && (
              <InfoRow label="Name parts">
                {[candidate.firstName, candidate.lastName]
                  .filter(Boolean)
                  .join(" ") || "—"}
              </InfoRow>
            )}
            <InfoRow label="Email">
              <a
                href={`mailto:${candidate.email}`}
                className="text-primary hover:underline"
              >
                {candidate.email}
              </a>
            </InfoRow>
            <InfoRow label="Phone">
              {phoneDisplay ? (
                <a
                  href={`tel:${phoneDisplay}`}
                  className="text-primary hover:underline"
                >
                  {phoneDisplay}
                </a>
              ) : (
                "—"
              )}
            </InfoRow>
            <InfoRow label="LinkedIn">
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
                "—"
              )}
            </InfoRow>
            <InfoRow label="Experience">
              {candidate.yearsExperience != null
                ? `${candidate.yearsExperience} years`
                : "—"}
            </InfoRow>
            <InfoRow label="Education">{candidate.education || "—"}</InfoRow>
            <InfoRow label="Expected salary">
              {candidate.expectedSalary != null
                ? formatExpectedSalary({
                    amount: candidate.expectedSalary,
                    currency: candidate.salaryCurrency,
                    period: candidate.salaryPeriod,
                  })
                : "—"}
            </InfoRow>
            <InfoRow label="Work authorized">
              {formatValue(candidate.workAuthorized)}
            </InfoRow>
            <InfoRow label="Preferred locations">
              {candidate.preferredLocations?.length
                ? candidate.preferredLocations.join(", ")
                : "—"}
            </InfoRow>
            <InfoRow label="Skills">
              {candidate.skills?.length ? candidate.skills.join(", ") : "—"}
            </InfoRow>
          </dl>
        </Section>

        <Section title="Application information">
          <dl className="space-y-4">
            <InfoRow label="Role">
              {job ? (
                <Link
                  href={`/dashboard/jobs/${job.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {job.title}
                </Link>
              ) : (
                "—"
              )}
            </InfoRow>
            {job && (
              <>
                <InfoRow label="Team">{job.team || "—"}</InfoRow>
                <InfoRow label="Location">{job.location || "—"}</InfoRow>
                <InfoRow label="Job status">
                  <span className="capitalize">{job.status}</span>
                </InfoRow>
              </>
            )}
            <InfoRow label="Pipeline stage">
              {stageLabel(candidate.status)}
            </InfoRow>
            <InfoRow label="Applied">
              {formatShortDate(candidate.createdAt)}
            </InfoRow>
            <InfoRow label="Resume">
              {candidate.resumeUrl ? (
                <a
                  href={candidate.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  View resume / CV
                </a>
              ) : (
                "—"
              )}
            </InfoRow>
            <InfoRow label="Additional files">
              {candidate.additionalFileUrls?.length ? (
                <ul className="space-y-1">
                  {candidate.additionalFileUrls.map((url) => (
                    <li key={url}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline"
                      >
                        {url.split("/").pop() || url}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                "—"
              )}
            </InfoRow>
            <InfoRow label="Video">
              {candidate.videoUrl ? (
                <a
                  href={candidate.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline"
                >
                  Open video
                </a>
              ) : (
                "—"
              )}
            </InfoRow>
          </dl>
        </Section>

        {(candidate.coverLetter || candidate.notes) && (
          <Section title="Cover letter & notes">
            {candidate.coverLetter ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground/40">
                  Cover letter
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/75">
                  {candidate.coverLetter}
                </p>
              </div>
            ) : null}
            {candidate.notes ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground/40">
                  Internal notes
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/75">
                  {candidate.notes}
                </p>
              </div>
            ) : null}
          </Section>
        )}

        {screeningEntries.length > 0 && (
          <Section title="Screening answers">
            <dl className="space-y-4">
              {screeningEntries.map(([key, value]) => (
                <InfoRow key={key} label={key}>
                  {formatValue(value)}
                </InfoRow>
              ))}
            </dl>
          </Section>
        )}
      </div>

      {canScheduleInterviews && (
        <ScheduleInterviewModal
          open={scheduleOpen}
          onClose={handleScheduleClose}
          onSubmit={handleCreateInterview}
          isSubmitting={creatingInterview}
          defaultTopic={`Interview with ${candidate.name}`}
          initialData={{
            topic: `Interview with ${candidate.name}`,
            candidateId: candidate.id,
            jobId: candidate.jobId || "",
          }}
        />
      )}

      {canManageApplications && (
        <SendCandidateEmailModal
          open={emailOpen}
          onClose={() => {
            if (!isSendingEmail) setEmailOpen(false);
          }}
          onSubmit={handleSendEmail}
          isSubmitting={isSendingEmail}
          candidateName={candidate.name}
          candidateEmail={candidate.email}
          jobTitle={job?.title || candidate.role || "the open role"}
          companyName={tenant?.name}
          senderName={user?.name}
          error={emailError}
        />
      )}

      {confirmDelete &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <button
              type="button"
              aria-label="Close"
              disabled={isDeleting}
              onClick={() => setConfirmDelete(false)}
              className="absolute inset-0 bg-transparent backdrop-blur-md"
            />
            <div className="animate-fade-up relative w-full max-w-sm overflow-hidden rounded-2xl border border-border/80 bg-surface p-6 shadow-[0_32px_64px_-24px_rgba(var(--shadow-color),0.28)]">
              <h2 className="text-lg font-semibold text-foreground">
                Delete application?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/55">
                <span className="font-medium text-foreground/75">
                  {candidate.name}
                </span>{" "}
                will be permanently removed, including their resume and related
                interview records. This cannot be undone.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-foreground/55 transition hover:bg-muted disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => void handleDelete()}
                  className="rounded-xl bg-destructive px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                >
                  {isDeleting ? "Deleting…" : "Delete"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
