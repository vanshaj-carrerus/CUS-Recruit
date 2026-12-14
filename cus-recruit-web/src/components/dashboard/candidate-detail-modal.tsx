"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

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
import { PIPELINE_STAGES, PRIMARY_PIPELINE_STAGES, type PipelineStage } from "@/lib/stages";
import { formatRelativeTime, formatShortDate } from "@/lib/time";
import type { Candidate, Job } from "@/lib/types";

type ActivityTab = "activity" | "details" | "files";

export type CandidateNavItem = {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
};

/** Badge colours per pipeline stage (light pill + strong text). */
const STAGE_BADGE: Record<string, string> = {
  applied: "bg-[#E1F5EA] text-[#1F8A50]",
  screening: "bg-[#FFF1E2] text-[#C2620A]",
  interview: "bg-[#EEEAFD] text-[#7C4DFF]",
  offered: "bg-[#FFF6D9] text-[#A07400]",
  hired: "bg-[#E1F5EA] text-[#1F8A50]",
  on_hold: "bg-[#F1F1F5] text-[#4B5563]",
  rejected: "bg-[#FDE6E6] text-[#D93636]",
};

/** Dot colours in the stage dropdown. */
const STAGE_DOT: Record<string, string> = {
  applied: "#A1A1AA",
  screening: "#9CA3AF",
  interview: "#A78BFA",
  offered: "#FCD34D",
  hired: "#6EE7B7",
  on_hold: "#D4D4D8",
  rejected: "#F87171",
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function stageMeta(status: string) {
  return PIPELINE_STAGES.find((stage) => stage.key === status) ?? { key: status, label: status };
}

function sourceLabel(source: Candidate["source"]) {
  return source === "manual" ? "Added by admin" : "Applied";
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
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
      {(Array.isArray(d) ? d : [d]).map((p) => (
        <path key={p} strokeLinecap="round" strokeLinejoin="round" d={p} />
      ))}
    </svg>
  );
}

const I = {
  mail: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  phone:
    "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
  link: "M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1",
  pin: [
    "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z",
    "M15 11a3 3 0 11-6 0 3 3 0 016 0z",
  ],
  hash: "M7 20l4-16m2 16l4-16M6 9h14M4 15h14",
  calendar: "M8 7V3m8 4V3M4 11h16M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  cap: [
    "M12 14l9-5-9-5-9 5 9 5z",
    "M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z",
  ],
  bulb: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z",
  chevDown: "M19 9l-7 7-7-7",
  chevLeft: "M15 19l-7-7 7-7",
  chevRight: "M9 5l7 7-7 7",
  video:
    "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
  chat: "M8 10h.01M12 10h.01M16 10h.01M21 16a2 2 0 01-2 2H7l-4 4V6a2 2 0 012-2h14a2 2 0 012 2v10z",
  file: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  external: "M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14",
  close: "M6 18L18 6M6 6l12 12",
};

function DetailRow({ icon, label, children }: { icon: string | string[]; label: string; children: React.ReactNode }) {
  return (
    <div title={label} className="flex items-start gap-3 py-[7px]">
      <span className="mt-[1px] shrink-0 text-[#9CA3AF]">
        <Icon d={icon} className="h-[15px] w-[15px]" />
      </span>
      <span className="sr-only">{label}</span>
      <div className="min-w-0 flex-1 text-[12.5px] leading-[18px] text-[#1F2937]">{children}</div>
    </div>
  );
}

const ACTION_BTN =
  "inline-flex h-[30px] items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 text-[12px] font-medium text-[#1F2937] transition hover:border-[#D9CCFF] hover:bg-[#F7F5FF] active:scale-95 disabled:opacity-60";

function StageDropdown({
  value,
  disabled,
  onChange,
}: {
  value: string;
  disabled?: boolean;
  onChange: (stage: PipelineStage) => void;
}) {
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

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={disabled}
        title="Change stage"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-[26px] items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white pl-2.5 pr-2 text-[11px] font-medium text-[#1F2937] transition hover:border-[#D9CCFF] disabled:opacity-60"
      >
        {stageMeta(value).label}
        <Icon d={I.chevDown} className={`h-3 w-3 text-[#6B7280] transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          className="animate-scale-in absolute right-0 top-[calc(100%+6px)] z-20 w-[72px] min-w-max rounded-lg border border-[#ECEDF2] bg-white py-1 shadow-[0_12px_32px_-12px_rgba(17,24,39,0.25)]"
        >
          {PIPELINE_STAGES.map((s) => {
            const active = s.key === value;
            return (
              <li key={s.key}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setOpen(false);
                    onChange(s.key);
                  }}
                  className={`flex w-full items-center gap-2 px-2.5 py-[7px] text-left text-[10.5px] transition hover:bg-[#F7F5FF] ${
                    active ? "font-medium text-[#9365FF]" : "text-[#6B7280]"
                  }`}
                >
                  <span
                    className="h-[5px] w-[5px] shrink-0 rounded-full"
                    style={{ background: active ? "#9365FF" : STAGE_DOT[s.key] ?? "#D4D4D8" }}
                  />
                  {s.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function CandidateDetailModal({
  open,
  candidateId,
  candidates,
  onClose,
  onNavigate,
  onStatusChange,
  onDelete,
}: {
  open: boolean;
  candidateId: string | null;
  candidates: CandidateNavItem[];
  onClose: () => void;
  onNavigate: (id: string) => void;
  onStatusChange?: (id: string, status: PipelineStage) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}) {
  const router = useRouter();
  const { user, tenant, hasPermission } = useSession();
  const canManageApplications = hasPermission("applications.manage");
  const canScheduleInterviews = canManageApplications;
  const [mounted, setMounted] = useState(false);
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<ActivityTab>("activity");
  const [isUpdating, setIsUpdating] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isScoring, setIsScoring] = useState(false);
  const [scoreToast, setScoreToast] = useState<string | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  const {
    isOpen: scheduleOpen,
    isCreating: creatingInterview,
    error: interviewError,
    created: createdInterview,
    linkCopied,
    open: openSchedule,
    close: handleScheduleClose,
    submit: handleCreateInterview,
    reset: resetSchedule,
  } = useInterviewScheduler(candidateId ?? undefined);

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
    setConfirmDelete(false);
    setScoreToast(null);
    resetSchedule();
    void load();
  }, [open, candidateId, load, resetSchedule]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      // The scheduling dialog stacks on top and owns Escape/arrow keys while open.
      if (scheduleOpen || confirmDelete || emailOpen) return;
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
  }, [open, onClose, onNavigate, candidates, index, scheduleOpen, confirmDelete, emailOpen]);

  const initials = candidate ? getInitials(candidate.name) : "";
  const stage = candidate ? stageMeta(candidate.status) : null;

  const phoneDisplay = candidate
    ? [candidate.phoneCountryCode, candidate.phone].filter(Boolean).join(" ").trim()
    : "";

  const activityItems = useMemo(() => {
    if (!candidate) return [];
    const items: { id: string; title: string; detail: string; when: string }[] = [
      {
        id: "created",
        title: candidate.source === "manual" ? "Candidate added by admin" : "Candidate applied",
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

  const files = useMemo(() => {
    if (!candidate) return [];
    const list: { label: string; url: string }[] = [];
    if (candidate.resumeUrl) list.push({ label: "Resume / CV", url: candidate.resumeUrl });
    for (const url of candidate.additionalFileUrls ?? []) {
      list.push({ label: decodeURIComponent(url.split("/").pop() || url), url });
    }
    if (candidate.videoUrl) list.push({ label: "Video", url: candidate.videoUrl });
    return list;
  }, [candidate]);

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

  const handleDelete = async () => {
    if (!candidate || !onDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(candidate.id);
      setConfirmDelete(false);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  const handleScoreMatch = async () => {
    if (!candidate) return;
    setIsScoring(true);
    setScoreToast(null);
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
      setScoreToast(
        payload.candidate?.matchScore != null
          ? `Match score updated to ${payload.candidate.matchScore}%.`
          : "Match score updated.",
      );
    } catch (err) {
      setScoreToast(err instanceof Error ? err.message : "Failed to score application.");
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
      const payload = (await response.json()) as { message?: string; sent?: boolean };
      if (redirectIfDeactivated(response, payload, router.replace)) return;
      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to send email.");
      }
      setEmailOpen(false);
      setScoreToast(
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

  if (!open || !mounted || !candidateId) return null;

  const primaryIdx = candidate
    ? PRIMARY_PIPELINE_STAGES.findIndex((x) => x.key === candidate.status)
    : -1;

  const detailEntries: [string, unknown][] = candidate
    ? [
        ["Work authorized", candidate.workAuthorized],
        ...Object.entries(candidate.screeningAnswers ?? {}),
      ]
    : [];

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-stretch justify-center sm:items-center sm:px-6 sm:py-6">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-[#111111]/70 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Candidate details"
        className="animate-scale-in relative z-10 flex h-full w-full flex-col overflow-hidden bg-white shadow-[0_40px_120px_-28px_rgba(0,0,0,0.6)] sm:h-[min(92vh,716px)] sm:max-w-[1070px] sm:rounded-[24px]"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 grid h-8 w-8 place-content-center rounded-full text-[#9CA3AF] transition hover:bg-[#F3F4F6] hover:text-[#111827]"
          aria-label="Close"
          title="Close (Esc)"
        >
          <Icon d={I.close} />
        </button>

        {isLoading ? (
          <div className="grid flex-1 place-content-center gap-3 p-8">
            <div className="h-10 w-48 animate-pulse rounded-lg bg-[#F3F4F6]" />
            <div className="h-4 w-64 animate-pulse rounded bg-[#F3F4F6]" />
          </div>
        ) : error || !candidate ? (
          <div className="grid flex-1 place-content-center p-8 text-center">
            <p className="text-sm font-medium text-[#4B5563]">{error || "Candidate not found."}</p>
            <button type="button" onClick={onClose} className={`${ACTION_BTN} mx-auto mt-4`}>
              Close
            </button>
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.78fr)]">
            {/* Left column */}
            <div className="overflow-y-auto px-6 pb-6 pt-10 sm:px-10 lg:border-r lg:border-[#F0F0F4]">
              <div className="flex items-start gap-3">
                <span className="grid h-[46px] w-[46px] shrink-0 place-content-center rounded-full bg-[#EEEAFD] text-[15px] font-bold text-[#9365FF]">
                  {initials}
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <h2 className="text-[17px] font-bold leading-tight tracking-[-0.01em] text-[#111827]">
                    {candidate.name}
                  </h2>
                  <p className="mt-1 text-[11.5px] text-[#6B7280]">
                    {job ? `${job.title}${job.team ? ` · ${job.team}` : ""}` : "No job linked"}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#E1F5EA] px-2.5 py-[3px] text-[10.5px] font-medium text-[#1F8A50]">
                      {sourceLabel(candidate.source)}
                    </span>
                    {stage && (
                      <span
                        className={`rounded-full px-2.5 py-[3px] text-[10.5px] font-medium ${STAGE_BADGE[stage.key] ?? "bg-[#F1F1F5] text-[#4B5563]"}`}
                      >
                        {stage.label}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  title={detailsOpen ? "Hide details" : "Show details"}
                  onClick={() => setDetailsOpen((v) => !v)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <h3 className="text-[12.5px] font-semibold text-[#111827]">Candidate details</h3>
                  <Icon
                    d={I.chevDown}
                    className={`h-3.5 w-3.5 text-[#6B7280] transition ${detailsOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {detailsOpen && (
                  <div className="mt-2">
                    <DetailRow icon={I.mail} label="Email">
                      <a href={`mailto:${candidate.email}`} className="text-[#7C4DFF] hover:underline">
                        {candidate.email}
                      </a>
                    </DetailRow>
                    <DetailRow icon={I.phone} label="Phone">
                      {phoneDisplay || "—"}
                    </DetailRow>
                    <DetailRow icon={I.link} label="LinkedIn profile">
                      {candidate.linkedinUrl ? (
                        <a
                          href={candidate.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="break-all text-[#7C4DFF] hover:underline"
                        >
                          {candidate.linkedinUrl}
                        </a>
                      ) : (
                        "—"
                      )}
                    </DetailRow>
                    <DetailRow icon={I.pin} label="Preferred locations">
                      {candidate.preferredLocations?.length ? (
                        <div className="flex flex-wrap gap-1.5">
                          {candidate.preferredLocations.map((loc) => (
                            <span
                              key={loc}
                              className="rounded-[4px] bg-[#EEEAFD] px-2 py-[1px] text-[11px] text-[#7C4DFF]"
                            >
                              {loc}
                            </span>
                          ))}
                        </div>
                      ) : (
                        "—"
                      )}
                    </DetailRow>
                    <DetailRow icon={I.hash} label="Expected salary">
                      {candidate.expectedSalary != null
                        ? formatExpectedSalary({
                            amount: candidate.expectedSalary,
                            currency: candidate.salaryCurrency,
                            period: candidate.salaryPeriod,
                          })
                        : "—"}
                    </DetailRow>
                    <DetailRow icon={I.calendar} label="Years of experience">
                      {candidate.yearsExperience != null ? `${candidate.yearsExperience} years` : "—"}
                    </DetailRow>
                    <DetailRow icon={I.cap} label="Education">
                      {candidate.education || "—"}
                    </DetailRow>
                    {candidate.skills?.length ? (
                      <DetailRow icon={I.bulb} label="Skills">
                        <div className="flex flex-wrap gap-1.5">
                          {candidate.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-[4px] bg-[#F1F1F5] px-2 py-[1px] text-[11px] text-[#374151]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </DetailRow>
                    ) : null}
                  </div>
                )}
              </div>

              {job && (
                <div className="mt-4 rounded-xl border border-[#ECEDF2] bg-white px-4 py-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-semibold text-[#111827]">{job.title}</p>
                      <p className="mt-1 text-[11px] text-[#9CA3AF]">
                        {candidate.source === "manual" ? "Added" : "Applied"} on{" "}
                        {formatShortDate(candidate.createdAt)}
                        {job.team ? ` · ${job.team}` : ""}
                      </p>
                    </div>
                    <StageDropdown
                      value={candidate.status}
                      disabled={isUpdating || !onStatusChange}
                      onChange={(s) => void handleStageChange(s)}
                    />
                  </div>

                  <div className="mt-3 flex gap-1.5">
                    {PRIMARY_PIPELINE_STAGES.map((s, i) => {
                      const filled = primaryIdx >= 0 ? i <= primaryIdx : i === 0;
                      return (
                        <div
                          key={s.key}
                          className={`h-[5px] flex-1 rounded-full ${filled ? "bg-[#7C4DFF]" : "bg-[#D8D9EE]"}`}
                          title={s.label}
                        />
                      );
                    })}
                  </div>

                  {candidate.education && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-[#F1F1F5] px-2.5 py-1 text-[10.5px] text-[#374151]">
                        {candidate.education}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {(candidate.coverLetter || candidate.notes) && (
                <div className="mt-5 space-y-4">
                  {candidate.coverLetter && (
                    <div>
                      <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9CA3AF]">
                        Cover letter
                      </h4>
                      <p className="mt-1.5 whitespace-pre-wrap text-[12.5px] leading-relaxed text-[#374151]">
                        {candidate.coverLetter}
                      </p>
                    </div>
                  )}
                  {candidate.notes && (
                    <div>
                      <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9CA3AF]">
                        Internal notes
                      </h4>
                      <p className="mt-1.5 whitespace-pre-wrap text-[12.5px] leading-relaxed text-[#374151]">
                        {candidate.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right column */}
            <div className="flex min-h-0 flex-col">
              <div className="shrink-0 px-6 pt-10 sm:px-11">
                <h3 className="text-[13px] font-semibold text-[#111827]">Activity</h3>
                <div className="mt-2 flex gap-1">
                  {(
                    [
                      ["activity", "Activity", "Event timeline"],
                      ["details", "Details", "Screening answers"],
                      ["files", "Files", "Resume & attachments"],
                    ] as const
                  ).map(([key, label, hint]) => (
                    <button
                      key={key}
                      type="button"
                      title={hint}
                      onClick={() => setTab(key)}
                      className={`shrink-0 border-b-2 px-2 pb-1.5 text-[11.5px] font-medium transition ${
                        tab === key
                          ? "border-[#7C4DFF] text-[#7C4DFF]"
                          : "border-transparent text-[#4B5563] hover:text-[#111827]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-6 pb-6 pt-6 sm:px-11">
                {tab === "activity" && (
                  <ul>
                    {activityItems.map((item, i) => (
                      <li key={item.id} className="relative flex gap-3.5 pb-6 last:pb-0">
                        {i < activityItems.length - 1 && (
                          <span className="absolute left-[5px] top-3 h-[calc(100%-4px)] w-px bg-[#D8D9EE]" />
                        )}
                        <span className="relative mt-[3px] h-[11px] w-[11px] shrink-0 rounded-full bg-[#7C4DFF] ring-[3px] ring-[#E4DCFF]" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-[12.5px] font-semibold text-[#111827]">{item.title}</p>
                            <span className="shrink-0 text-[10.5px] text-[#6B7280]">{item.when}</span>
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-relaxed text-[#6B7280]">
                            {item.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {tab === "details" && (
                  <dl>
                    {detailEntries.map(([key, value]) => (
                      <div key={key} className="flex items-start justify-between gap-6 py-[9px]">
                        <dt className="text-[9.5px] font-medium uppercase tracking-[0.08em] text-[#6B7280]">
                          {key.replace(/\s+/g, " ")}
                        </dt>
                        <dd className="text-right text-[11.5px] text-[#111827]">{formatValue(value)}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {tab === "files" && (
                  <div className="max-w-[240px] space-y-2">
                    {files.length === 0 ? (
                      <p className="text-[12px] text-[#9CA3AF]">No files uploaded.</p>
                    ) : (
                      files.map((f) => (
                        <a
                          key={f.url}
                          href={f.url}
                          target="_blank"
                          rel="noreferrer"
                          className="group flex items-center gap-3 rounded-lg bg-[#F7F7FA] px-2 py-1.5 transition hover:bg-[#F1EDFF]"
                        >
                          <span className="grid h-[30px] w-[30px] shrink-0 place-content-center rounded-md bg-[#EEEAFD] text-[#9365FF]">
                            <Icon d={I.file} className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-[#111827]">
                            {f.label}
                          </span>
                          <Icon d={I.external} className="h-3.5 w-3.5 shrink-0 text-[#6B7280] group-hover:text-[#7C4DFF]" />
                        </a>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Bottom action bar */}
        {candidate && !isLoading && !error && (
          <div className="mx-6 shrink-0 border-t border-[#F0F0F4] py-4 sm:mx-10">
            {(interviewError || scoreToast || createdInterview) && (
              <div className="mb-3 flex flex-wrap justify-center gap-2">
                {interviewError && (
                  <p className="rounded-lg bg-[#FFF2F2] px-3 py-1.5 text-[11.5px] text-[#D93636]">{interviewError}</p>
                )}
                {scoreToast && (
                  <p
                    className={`rounded-lg px-3 py-1.5 text-[11.5px] ${
                      scoreToast.toLowerCase().includes("fail")
                        ? "bg-[#FFF2F2] text-[#D93636]"
                        : "bg-[#EEEAFD] text-[#7C4DFF]"
                    }`}
                  >
                    {scoreToast}
                  </p>
                )}
                {createdInterview && (
                  <div className="flex flex-wrap items-center gap-2 rounded-lg bg-[#EEEAFD] px-3 py-1.5 text-[11.5px] text-[#7C4DFF]">
                    <span className="font-semibold">
                      {linkCopied ? "Meeting created · link copied" : "Meeting created"}
                    </span>
                    {createdInterview.joinUrl && (
                      <>
                        <a href={createdInterview.joinUrl} target="_blank" rel="noreferrer" className="underline">
                          Open lobby
                        </a>
                        <a
                          href={buildInviteMailto(candidate, createdInterview.topic, createdInterview.joinUrl)}
                          className="underline"
                        >
                          Email link to candidate
                        </a>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 lg:w-[220px]">
                <button
                  type="button"
                  disabled={index <= 0}
                  onClick={() => index > 0 && onNavigate(candidates[index - 1].id)}
                  className="grid h-7 w-7 place-content-center rounded-full text-[#111827] transition hover:bg-[#F3F4F6] disabled:opacity-30"
                  aria-label="Previous candidate"
                  title="Previous candidate (←)"
                >
                  <Icon d={I.chevLeft} className="h-3.5 w-3.5" />
                </button>
                <span className="text-[11.5px] font-medium text-[#111827]">
                  {index >= 0 ? `${index + 1} of ${candidates.length}` : "—"}
                </span>
                <button
                  type="button"
                  disabled={index < 0 || index >= candidates.length - 1}
                  onClick={() =>
                    index >= 0 && index < candidates.length - 1 && onNavigate(candidates[index + 1].id)
                  }
                  className="grid h-7 w-7 place-content-center rounded-full text-[#111827] transition hover:bg-[#F3F4F6] disabled:opacity-30"
                  aria-label="Next candidate"
                  title="Next candidate (→)"
                >
                  <Icon d={I.chevRight} className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-1 flex-wrap items-center gap-2 lg:justify-center lg:pr-[220px]">
                {canScheduleInterviews && (
                  <button
                    type="button"
                    disabled={creatingInterview}
                    title="Schedule meeting"
                    onClick={openSchedule}
                    className={ACTION_BTN}
                  >
                    <Icon d={I.video} className="h-3.5 w-3.5" />
                    {creatingInterview ? "Creating…" : "Meeting"}
                  </button>
                )}

                {canManageApplications && (
                  <button
                    type="button"
                    disabled={isScoring}
                    title={candidate.matchScore != null ? "Recalculate match score" : "Generate match score"}
                    onClick={() => void handleScoreMatch()}
                    className={ACTION_BTN}
                  >
                    {isScoring
                      ? "Scoring…"
                      : candidate.matchScore != null
                        ? `Rescore · ${candidate.matchScore}%`
                        : "Score match"}
                  </button>
                )}

                {candidate.resumeUrl && (
                  <a href={candidate.resumeUrl} target="_blank" rel="noreferrer" title="Open resume" className={ACTION_BTN}>
                    Resume
                  </a>
                )}

                {canManageApplications && (
                  <button
                    type="button"
                    title="Send email to candidate"
                    onClick={() => {
                      setEmailError(null);
                      setEmailOpen(true);
                    }}
                    className={ACTION_BTN}
                  >
                    Send email
                  </button>
                )}

                <button
                  type="button"
                  disabled
                  aria-label="Chat with candidate"
                  title="Chat — coming soon"
                  className="grid h-[30px] w-[30px] place-content-center rounded-full border border-[#E5E7EB] bg-white text-[#4B5563] disabled:cursor-not-allowed"
                >
                  <Icon d={I.chat} className="h-3.5 w-3.5" />
                </button>

                {canManageApplications && onDelete && (
                  <button
                    type="button"
                    disabled={isDeleting}
                    title="Delete application"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex h-[30px] items-center rounded-full bg-[#FDE6E6] px-3.5 text-[12px] font-medium text-[#D93636] transition hover:bg-[#FBD5D5] active:scale-95 disabled:opacity-60"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {canScheduleInterviews && candidate && (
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

      {canManageApplications && candidate && (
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

      {confirmDelete && candidate && (
        <div className="fixed inset-0 z-110 flex items-center justify-center p-4">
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
            aria-labelledby="delete-candidate-title"
            className="animate-scale-in relative w-full max-w-[340px] rounded-2xl bg-white p-6 shadow-[0_24px_60px_-20px_rgba(17,24,39,0.35)]"
          >
            <h2 id="delete-candidate-title" className="text-[18px] font-semibold tracking-[-0.01em] text-[#111827]">
              Delete application?
            </h2>
            <p className="mt-3 text-[13px] leading-[1.6] text-[#4B5563]">
              <span className="font-semibold text-[#374151]">{candidate.name}</span> will be permanently removed,
              including their resume and related interview records. This cannot be undone.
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
        </div>
      )}
    </div>,
    document.body,
  );
}
