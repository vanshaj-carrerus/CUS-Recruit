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
import { useInterviewScheduler } from "@/hooks/use-interview-scheduler";
import { useSession } from "@/hooks/use-session";
import { redirectIfDeactivated } from "@/lib/api-auth";
import { buildInviteMailto } from "@/lib/interview-invite";
import { formatExpectedSalary } from "@/lib/job-settings";
import { PIPELINE_STAGES } from "@/lib/stages";
import { formatRelativeTime, formatShortDate } from "@/lib/time";
import type { Candidate, Job } from "@/lib/types";

const PURPLE = "#9365FF";

function stageLabel(status: string) {
  return PIPELINE_STAGES.find((stage) => stage.key === status)?.label ?? status;
}

function stageColor(status: string) {
  if (status === "hired") return "bg-[#D7F5C8] text-[#2D6A1F]";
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

function Icon({ d, className = "h-4 w-4" }: { d: string | string[]; className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      {(Array.isArray(d) ? d : [d]).map((p) => (
        <path key={p} strokeLinecap="round" strokeLinejoin="round" d={p} />
      ))}
    </svg>
  );
}

const ICONS = {
  back: "M15 19l-7-7 7-7",
  video:
    "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
  mail: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  info: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  refresh:
    "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  user: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  briefcase:
    "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  clipboard:
    "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
  note: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
  file: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  external: "M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14",
};

const LINK = "font-semibold text-[#9365FF] hover:underline";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[108px_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[128px_minmax(0,1fr)]">
      <dt className="text-[12.5px] leading-5 text-[#4B4F58]">{label}</dt>
      <dd className="break-words text-[12.5px] font-semibold leading-5 text-[#111827]">{children}</dd>
    </div>
  );
}

function Card({
  icon,
  title,
  children,
  className = "",
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-[#ECEDF2] bg-white p-5 sm:px-5 sm:py-6 ${className}`}>
      <h2 className="flex items-center gap-2.5 text-[15px] font-semibold text-[#111827]">
        <span className="text-[#9365FF]">
          <Icon d={ICONS[icon as keyof typeof ICONS]} className="h-4 w-4" />
        </span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

const TOP_BTN =
  "inline-flex h-[30px] items-center gap-2 rounded-lg px-3 text-[13px] font-medium transition active:scale-95 disabled:opacity-60";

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
      setError(err instanceof Error ? err.message : "Failed to load candidate.");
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
      setToast(err instanceof Error ? err.message : "Failed to delete application.");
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
      setToast(err instanceof Error ? err.message : "Failed to score application.");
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
      setEmailError(err instanceof Error ? err.message : "Failed to send email.");
    } finally {
      setIsSendingEmail(false);
    }
  };

  const backLink = (
    <Link
      href={resolvedBackHref}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground/55 transition hover:text-[#9365FF]"
    >
      <Icon d={ICONS.back} />
      {resolvedBackLabel}
    </Link>
  );

  if (isLoading) {
    return (
      <div className="animate-fade-up space-y-4">
        <div className="h-4 w-40 rounded bg-muted" />
        <div className="space-y-5 rounded-[24px] bg-white p-6 sm:p-9">
          <div className="h-9 w-72 rounded-lg bg-muted" />
          <div className="h-20 rounded-2xl bg-muted/60" />
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="h-64 rounded-2xl bg-muted/60" />
            <div className="h-64 rounded-2xl bg-muted/60" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="animate-fade-up space-y-4">
        {backLink}
        <div className="rounded-[24px] bg-white p-8 text-center">
          <p className="text-sm font-medium text-foreground/70">{error || "Candidate not found."}</p>
        </div>
      </div>
    );
  }

  const phoneDisplay = [candidate.phoneCountryCode, candidate.phone]
    .filter(Boolean)
    .join(" ")
    .trim();

  const half = Math.ceil(screeningEntries.length / 2);
  const screeningCols = [screeningEntries.slice(0, half), screeningEntries.slice(half)].filter(
    (col) => col.length > 0,
  );

  const isErrorToast =
    toast?.toLowerCase().includes("fail") || toast?.toLowerCase().includes("could not");

  return (
    <div className="animate-fade-up space-y-4">
      {backLink}

      <div className="rounded-[24px] bg-white p-5 shadow-[0_24px_60px_-30px_rgba(17,24,39,0.18)] sm:p-9">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-[#111827]">
                {candidate.name}
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${stageColor(candidate.status)}`}
              >
                {stageLabel(candidate.status)}
              </span>
            </div>
            <p className="mt-1.5 text-[13.5px] text-[#111827]">{candidate.email}</p>
            <p className="mt-2 text-[12px] text-[#374151]">
              Applied {formatShortDate(candidate.createdAt)} • {formatRelativeTime(candidate.createdAt)} ago
            </p>
            <p className="mt-1 text-[12px] text-[#374151]">
              Source: {candidate.source === "manual" ? "Added manually" : "Application"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {canScheduleInterviews && (
              <button
                type="button"
                disabled={creatingInterview}
                title="Schedule meeting"
                onClick={openSchedule}
                className={`${TOP_BTN} bg-[#9365FF] text-white hover:bg-[#7f4dff]`}
              >
                <Icon d={ICONS.video} />
                {creatingInterview ? "Creating…" : "Meeting"}
              </button>
            )}
            {canManageApplications && (
              <button
                type="button"
                title="Send email to candidate"
                onClick={() => {
                  setEmailError(null);
                  setEmailOpen(true);
                }}
                className={`${TOP_BTN} bg-[#F5F5F8] text-[#111827] hover:bg-[#ECECF2]`}
              >
                <Icon d={ICONS.mail} className="h-3.5 w-3.5" />
                Send Email
              </button>
            )}
            {canManageApplications && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className={`${TOP_BTN} bg-[#FFF2F2] text-[#F26464] hover:bg-[#FFE4E4]`}
              >
                Delete
              </button>
            )}
          </div>
        </div>

        {toast && (
          <div
            className={`mt-5 rounded-xl px-4 py-2.5 text-sm ${
              isErrorToast ? "bg-[#FFF2F2] text-[#D93636]" : "bg-[#EEEAFD] text-[#6D3FF5]"
            }`}
          >
            {toast}
          </div>
        )}

        {interviewError && (
          <p className="mt-5 rounded-xl bg-[#FFF2F2] px-4 py-2.5 text-sm text-[#D93636]">{interviewError}</p>
        )}

        {createdInterview && (
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-[#EEEAFD] px-4 py-2.5">
            <span className="text-sm font-semibold text-[#6D3FF5]">
              {linkCopied ? "Meeting created · link copied" : "Meeting created"}
            </span>
            {createdInterview.joinUrl && (
              <>
                <a
                  href={createdInterview.joinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-[#6D3FF5] underline decoration-[#6D3FF5]/40"
                >
                  Open lobby
                </a>
                <a
                  href={buildInviteMailto(candidate, createdInterview.topic, createdInterview.joinUrl)}
                  className="text-sm font-medium text-[#6D3FF5] underline decoration-[#6D3FF5]/40"
                >
                  Email link to candidate
                </a>
              </>
            )}
          </div>
        )}

        {/* Match score */}
        <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-2xl bg-[#F7F6FD] px-5 py-4">
          <div className="shrink-0">
            <p className="text-[11px] text-[#374151]">Match Score</p>
            <div className="mt-0.5 flex items-center gap-4">
              <span className="text-[30px] font-bold leading-none tracking-[-0.03em] text-[#6D3FF5]">
                {candidate.matchScore != null ? `${candidate.matchScore}%` : "—"}
              </span>
              <span className="mt-1 h-[7px] w-[136px] overflow-hidden rounded-full bg-[#E5E7EF]">
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${candidate.matchScore ?? 0}%`, background: PURPLE }}
                />
              </span>
            </div>
          </div>

          <div className="flex min-w-[220px] flex-1 items-start gap-2.5 lg:justify-end">
            <span className="mt-0.5 shrink-0 text-[#9365FF]">
              <Icon d={ICONS.info} />
            </span>
            <p className="max-w-[420px] text-[12.5px] leading-[1.5] text-[#374151]">
              {candidate.matchScore != null
                ? candidate.matchScoreReason || "Scored against the job requirements."
                : "Unscored — scoring runs right after apply. You can also score it manually."}
            </p>
          </div>

          {canManageApplications && (
            <button
              type="button"
              disabled={isScoring}
              onClick={() => void handleScoreMatch()}
              className="inline-flex h-[34px] shrink-0 items-center gap-2 rounded-lg bg-[#EEEAFD] px-3.5 text-[13px] font-medium text-[#9365FF] transition hover:bg-[#E2DBFC] disabled:opacity-60"
            >
              <Icon d={ICONS.refresh} className={`h-3.5 w-3.5 ${isScoring ? "animate-spin" : ""}`} />
              {isScoring ? "Scoring…" : candidate.matchScore != null ? "Rescore" : "Score now"}
            </button>
          )}
        </div>

        {/* Info cards */}
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <Card icon="user" title="Candidate Information">
            <dl className="space-y-2">
              <Row label="Full Name">{candidate.name}</Row>
              {(candidate.firstName || candidate.lastName) && (
                <Row label="Name Parts">
                  {[candidate.firstName, candidate.lastName].filter(Boolean).join(" ") || "—"}
                </Row>
              )}
              <Row label="Email">
                <a href={`mailto:${candidate.email}`} className="font-normal hover:text-[#9365FF]">
                  {candidate.email}
                </a>
              </Row>
              <Row label="Phone">
                {phoneDisplay ? (
                  <a href={`tel:${phoneDisplay}`} className="hover:text-[#9365FF]">
                    {phoneDisplay}
                  </a>
                ) : (
                  "—"
                )}
              </Row>
              <Row label="LinkedIn">
                {candidate.linkedinUrl ? (
                  <a href={candidate.linkedinUrl} target="_blank" rel="noreferrer" className={`break-all ${LINK}`}>
                    {candidate.linkedinUrl}
                  </a>
                ) : (
                  "—"
                )}
              </Row>
              <Row label="Experience">
                {candidate.yearsExperience != null ? `${candidate.yearsExperience} years` : "—"}
              </Row>
              <Row label="Education">{candidate.education || "—"}</Row>
              <Row label="Expected Salary">
                {candidate.expectedSalary != null
                  ? formatExpectedSalary({
                      amount: candidate.expectedSalary,
                      currency: candidate.salaryCurrency,
                      period: candidate.salaryPeriod,
                    })
                  : "—"}
              </Row>
              <Row label="Work Authorized">{formatValue(candidate.workAuthorized)}</Row>
              <Row label="Preferred Locations">
                {candidate.preferredLocations?.length ? candidate.preferredLocations.join(", ") : "—"}
              </Row>
              <Row label="Skills">{candidate.skills?.length ? candidate.skills.join(", ") : "—"}</Row>
            </dl>
          </Card>

          <Card icon="briefcase" title="Application Information">
            <dl className="space-y-2">
              <Row label="Role">
                {job ? (
                  <Link href={`/dashboard/jobs/${job.id}`} className="hover:text-[#9365FF]">
                    {job.title}
                  </Link>
                ) : (
                  "—"
                )}
              </Row>
              {job && (
                <>
                  <Row label="Team">{job.team || "—"}</Row>
                  <Row label="Location">{job.location || "—"}</Row>
                  <Row label="Job Status">
                    <span className="inline-block rounded-full bg-[#EEEAFD] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[#9365FF]">
                      {job.status}
                    </span>
                  </Row>
                </>
              )}
              <Row label="Pipeline Stage">
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${stageColor(candidate.status)}`}
                >
                  {stageLabel(candidate.status)}
                </span>
              </Row>
              <Row label="Applied">{formatShortDate(candidate.createdAt)}</Row>
              <Row label="Resume">
                {candidate.resumeUrl ? (
                  <a
                    href={candidate.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#9365FF] hover:underline"
                  >
                    <Icon d={ICONS.file} className="h-3.5 w-3.5" />
                    View resume / CV
                    <Icon d={ICONS.external} className="h-3 w-3" />
                  </a>
                ) : (
                  "—"
                )}
              </Row>
              <Row label="Additional Files">
                {candidate.additionalFileUrls?.length ? (
                  <ul className="space-y-1">
                    {candidate.additionalFileUrls.map((url) => (
                      <li key={url}>
                        <a href={url} target="_blank" rel="noreferrer" className={LINK}>
                          {url.split("/").pop() || url}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  "—"
                )}
              </Row>
              <Row label="Video">
                {candidate.videoUrl ? (
                  <a href={candidate.videoUrl} target="_blank" rel="noreferrer" className={LINK}>
                    Open video
                  </a>
                ) : (
                  "—"
                )}
              </Row>
            </dl>
          </Card>

          {screeningEntries.length > 0 && (
            <Card icon="clipboard" title="Screening Answers" className="lg:col-span-2">
              <div className="grid gap-y-2 lg:grid-cols-2">
                {screeningCols.map((col, i) => (
                  <dl
                    key={i}
                    className={`space-y-2 ${i === 1 ? "lg:border-l lg:border-[#ECEDF2] lg:pl-9" : "lg:pr-9"}`}
                  >
                    {col.map(([key, value]) => (
                      <Row key={key} label={key}>
                        {formatValue(value)}
                      </Row>
                    ))}
                  </dl>
                ))}
              </div>
            </Card>
          )}

          {(candidate.coverLetter || candidate.notes) && (
            <Card icon="note" title="Cover Letter & Notes" className="lg:col-span-2">
              <div className="space-y-4">
                {candidate.coverLetter && (
                  <div>
                    <p className="text-[12.5px] text-[#4B4F58]">Cover letter</p>
                    <p className="mt-1.5 whitespace-pre-wrap text-[13px] leading-relaxed text-[#111827]">
                      {candidate.coverLetter}
                    </p>
                  </div>
                )}
                {candidate.notes && (
                  <div>
                    <p className="text-[12.5px] text-[#4B4F58]">Internal notes</p>
                    <p className="mt-1.5 whitespace-pre-wrap text-[13px] leading-relaxed text-[#111827]">
                      {candidate.notes}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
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
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
            <button
              type="button"
              aria-label="Close"
              disabled={isDeleting}
              onClick={() => setConfirmDelete(false)}
              className="absolute inset-0 bg-white/30 backdrop-blur-md"
            />
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-application-title"
              className="animate-scale-in relative w-full max-w-[340px] rounded-2xl bg-white p-6 shadow-[0_24px_60px_-20px_rgba(17,24,39,0.35)]"
            >
              <h2 id="delete-application-title" className="text-[18px] font-semibold tracking-[-0.01em] text-[#111827]">
                Delete application?
              </h2>
              <p className="mt-3 text-[13px] leading-[1.6] text-[#4B5563]">
                <span className="font-semibold text-[#374151]">{candidate.name}</span> will be permanently
                removed, including their resume and related interview records. This cannot be undone.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setConfirmDelete(false)}
                  className="h-8 rounded-lg bg-[#4A4A4A] px-4 text-[12px] font-medium text-white transition hover:bg-[#333] disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => void handleDelete()}
                  className="h-8 rounded-lg bg-[#9365FF] px-4 text-[12px] font-medium text-white transition hover:bg-[#7f4dff] disabled:opacity-60"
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
