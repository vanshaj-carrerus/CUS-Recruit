"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import type { JobPipeline, PipelineCandidate } from "@/lib/types";

export interface ScheduleInterviewFormData {
  topic: string;
  date: string;
  time: string;
  durationMinutes: number;
  timezone: string;
  jobId: string;
  candidateId: string;
  agenda: string;
  interviewType: string;
}

interface ScheduleInterviewModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ScheduleInterviewFormData) => Promise<void>;
  isSubmitting: boolean;
  submitError?: string | null;
  defaultTopic?: string;
  mode?: "create" | "edit";
  initialData?: Partial<ScheduleInterviewFormData>;
}

const INTERVIEW_TYPES = [   
  { value: "", label: "Select type…" },
  { value: "screening", label: "Phone / screening" },
  { value: "technical", label: "Technical" },
  { value: "behavioral", label: "Behavioral / culture" },
  { value: "hiring_manager", label: "Hiring manager" },
  { value: "final", label: "Final round" },
  { value: "other", label: "Other" },
] as const;

const DURATIONS = [15, 30, 45, 60, 90, 120] as const;

const fieldLabel = "mb-1.5 block text-[13px] font-medium text-[#1F2937]";
const optional = "text-[10.5px] font-normal text-[#9CA3AF]";
const inputClass =
  "h-[36px] w-full rounded-[10px] border border-[#E5E7EB] bg-white px-3 text-[13px] text-[#111827] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#9365FF] focus:ring-[3px] focus:ring-[#9365FF]/15 disabled:opacity-60";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function roundToNextQuarterHour(date: Date) {
  const next = new Date(date.getTime());
  next.setSeconds(0, 0);
  const minutes = next.getMinutes();
  const remainder = minutes % 15;
  if (remainder !== 0) {
    next.setMinutes(minutes + (15 - remainder));
  }
  return next;
}

function defaultForm(defaultTopic = ""): ScheduleInterviewFormData {
  const start = roundToNextQuarterHour(new Date(Date.now() + 15 * 60 * 1000));
  return {
    topic: defaultTopic,
    date: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`,
    time: `${pad(start.getHours())}:${pad(start.getMinutes())}`,
    durationMinutes: 45,
    timezone:
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
        : "UTC",
    jobId: "",
    candidateId: "",
    agenda: "",
    interviewType: "",
  };
}

function buildForm(
  defaultTopic: string,
  initialData?: Partial<ScheduleInterviewFormData>,
): ScheduleInterviewFormData {
  const base = defaultForm(defaultTopic);
  return initialData ? { ...base, ...initialData } : base;
}

function flattenCandidates(pipelines: JobPipeline[]): PipelineCandidate[] {
  const list: PipelineCandidate[] = [];
  for (const pipeline of pipelines) {
    for (const stage of Object.values(pipeline.candidates)) {
      list.push(...stage);
    }
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

export function ScheduleInterviewModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  submitError = null,
  defaultTopic = "",
  mode = "create",
  initialData,
}: ScheduleInterviewModalProps) {
  const isEdit = mode === "edit";
  const [form, setForm] = useState<ScheduleInterviewFormData>(() =>
    buildForm(defaultTopic, initialData),
  );
  const [mounted, setMounted] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [jobs, setJobs] = useState<Array<{ id: string; title: string; team: string }>>(
    [],
  );
  const [candidates, setCandidates] = useState<PipelineCandidate[]>([]);
  const [titleTouched, setTitleTouched] = useState(false);

  const filteredCandidates = useMemo(() => {
    if (!form.jobId) return candidates;
    return candidates.filter((c) => c.jobId === form.jobId);
  }, [candidates, form.jobId]);

  const selectedCandidate = useMemo(
    () => filteredCandidates.find((c) => c.id === form.candidateId) ?? null,
    [filteredCandidates, form.candidateId],
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setForm(buildForm(defaultTopic, initialData));
      setTitleTouched(false);
      setOptionsError(null);
      setJobs([]);
      setCandidates([]);
      return;
    }

    setForm(buildForm(defaultTopic, initialData));
    setTitleTouched(isEdit);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let cancelled = false;
    setLoadingOptions(true);
    setOptionsError(null);

    void Promise.all([
      fetch("/api/jobs").then(async (res) => {
        if (!res.ok) throw new Error("Could not load jobs.");
        const payload = await res.json();
        return (payload.jobs ?? []) as Array<{
          id: string;
          title: string;
          team?: string;
          status: string;
        }>;
      }),
      fetch("/api/candidates").then(async (res) => {
        if (!res.ok) throw new Error("Could not load candidates.");
        const payload = await res.json();
        return flattenCandidates((payload.pipelines ?? []) as JobPipeline[]);
      }),
    ])
      .then(([jobList, candidateList]) => {
        if (cancelled) return;
        setJobs(
          jobList
            .filter((j) => j.status === "published" || j.status === "draft")
            .map((j) => ({ id: j.id, title: j.title, team: j.team || "" })),
        );
        setCandidates(candidateList);
      })
      .catch((error) => {
        if (cancelled) return;
        setOptionsError(
          error instanceof Error ? error.message : "Could not load options.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoadingOptions(false);
      });

    return () => {
      cancelled = true;
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
    // initialData is intentionally excluded — it should only seed the form when the
    // modal transitions from closed to open, not on every parent re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, onClose, defaultTopic, isEdit]);

  const update = <K extends keyof ScheduleInterviewFormData>(
    key: K,
    value: ScheduleInterviewFormData[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleCandidateChange = (candidateId: string) => {
    const candidate = filteredCandidates.find((c) => c.id === candidateId);
    setForm((prev) => ({
      ...prev,
      candidateId,
      jobId: candidate && !prev.jobId ? candidate.jobId : prev.jobId,
      topic:
        !titleTouched && candidate
          ? `Interview with ${candidate.name}`
          : prev.topic,
    }));
  };

  const handleJobChange = (jobId: string) => {
    setForm((prev) => {
      const stillValid =
        !prev.candidateId ||
        candidates.some((c) => c.id === prev.candidateId && c.jobId === jobId);
      return {
        ...prev,
        jobId,
        candidateId: stillValid || !jobId ? prev.candidateId : "",
      };
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.topic.trim() || !form.date || !form.time) return;
    await onSubmit(form);
  };

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-start justify-center overflow-y-auto px-4 py-6 sm:px-6 sm:pt-[6vh] sm:pb-10">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="fixed inset-0 bg-white/30 backdrop-blur-md"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-interview-title"
        className="animate-scale-in relative z-10 w-full max-w-[500px] rounded-[24px] bg-white px-6 py-7 shadow-[0_32px_80px_-24px_rgba(17,24,39,0.35)] sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2
            id="schedule-interview-title"
            className="text-[24px] font-bold tracking-[-0.02em] text-[#111827]"
          >
            {isEdit ? "Edit interview" : "Schedule interview"}
          </h2>
          <p className="mt-1.5 max-w-[400px] text-[13px] leading-[1.55] text-[#6B7280]">
            {isEdit
              ? "Update the meeting title, time, or details. The Zoom lobby link stays the same."
              : "Set the meeting details, then create a Zoom lobby link for the candidate and hiring team."}
          </p>
        </header>

        <form onSubmit={handleSubmit} className="mt-5">
          <div className="max-h-[min(64vh,560px)] space-y-4 overflow-y-auto px-px pb-px">
            {optionsError && (
              <div className="rounded-[10px] bg-[#FFF2F2] px-3.5 py-2.5 text-[13px] text-[#D93636]">
                {optionsError}
              </div>
            )}

            {submitError && (
              <div className="rounded-[10px] bg-[#FFF2F2] px-3.5 py-2.5 text-[13px] text-[#D93636]">
                {submitError}
              </div>
            )}

            <div>
              <label htmlFor="schedule-topic" className={fieldLabel}>
                Meeting title <span className="text-[#9365FF]">*</span>
              </label>
              <input
                id="schedule-topic"
                className={inputClass}
                value={form.topic}
                onChange={(e) => {
                  setTitleTouched(true);
                  update("topic", e.target.value);
                }}
                placeholder="Interview with Alex Carter"
                required
                autoFocus
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="schedule-date" className={fieldLabel}>
                  Date <span className="text-[#9365FF]">*</span>
                </label>
                <input
                  id="schedule-date"
                  type="date"
                  className={inputClass}
                  value={form.date}
                  onChange={(e) => update("date", e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="schedule-time" className={fieldLabel}>
                  Start time <span className="text-[#9365FF]">*</span>
                </label>
                <input
                  id="schedule-time"
                  type="time"
                  className={inputClass}
                  value={form.time}
                  onChange={(e) => update("time", e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="schedule-duration" className={fieldLabel}>
                  Duration <span className="text-[#9365FF]">*</span>
                </label>
                <select
                  id="schedule-duration"
                  className={inputClass}
                  value={form.durationMinutes}
                  onChange={(e) => update("durationMinutes", Number(e.target.value))}
                  required
                >
                  {DURATIONS.map((mins) => (
                    <option key={mins} value={mins}>
                      {mins} minutes
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="schedule-timezone" className={fieldLabel}>
                  Timezone
                </label>
                <input
                  id="schedule-timezone"
                  className={inputClass}
                  value={form.timezone}
                  onChange={(e) => update("timezone", e.target.value)}
                  placeholder="Asia/Kolkata"
                />
              </div>
              <div>
                <label htmlFor="schedule-type" className={fieldLabel}>
                  Interview type <span className={optional}>(optional)</span>
                </label>
                <select
                  id="schedule-type"
                  className={inputClass}
                  value={form.interviewType}
                  onChange={(e) => update("interviewType", e.target.value)}
                >
                  {INTERVIEW_TYPES.map((type) => (
                    <option key={type.value || "none"} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="schedule-job" className={fieldLabel}>
                  Related job <span className={optional}>(optional)</span>
                </label>
                <select
                  id="schedule-job"
                  className={inputClass}
                  value={form.jobId}
                  onChange={(e) => handleJobChange(e.target.value)}
                  disabled={loadingOptions}
                >
                  <option value="">No job linked</option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title}
                      {job.team ? ` · ${job.team}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="schedule-candidate" className={fieldLabel}>
                Candidate <span className={optional}>(optional)</span>
              </label>
              <select
                id="schedule-candidate"
                className={inputClass}
                value={form.candidateId}
                onChange={(e) => handleCandidateChange(e.target.value)}
                disabled={loadingOptions}
              >
                <option value="">
                  {loadingOptions ? "Loading candidates…" : "No candidate linked"}
                </option>
                {filteredCandidates.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.name}
                    {candidate.email ? ` · ${candidate.email}` : ""}
                  </option>
                ))}
              </select>
              {selectedCandidate ? (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#6B7280]">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Linked to {selectedCandidate.name}
                  {selectedCandidate.status ? ` · ${selectedCandidate.status}` : ""}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="schedule-agenda" className={fieldLabel}>
                Agenda / notes <span className={optional}>(optional)</span>
              </label>
              <textarea
                id="schedule-agenda"
                rows={3}
                className={`${inputClass} h-auto min-h-[50px] resize-none py-2.5`}
                value={form.agenda}
                onChange={(e) => update("agenda", e.target.value)}
                placeholder="Round focus, interviewers, prep notes for the panel…"
              />
            </div>
          </div>

          <footer className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-[34px] w-full rounded-[10px] bg-[#4A4A4A] px-5 text-[13px] font-medium text-white transition hover:bg-[#333] disabled:opacity-60 sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !form.topic.trim() || !form.date || !form.time}
              className="h-[34px] w-full rounded-[10px] bg-[#9365FF] px-5 text-[13px] font-medium text-white transition hover:bg-[#7f4dff] disabled:opacity-60 sm:w-auto sm:min-w-[122px]"
            >
              {isSubmitting
                ? isEdit
                  ? "Saving changes…"
                  : "Creating lobby…"
                : isEdit
                  ? "Save changes"
                  : "Create interview"}
            </button>
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  );
}
