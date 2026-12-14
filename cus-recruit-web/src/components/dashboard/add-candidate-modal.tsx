"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { PIPELINE_STAGES } from "@/lib/stages";
import type { Job } from "@/lib/types";

export interface AddCandidateFormData {
  jobId: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  notes: string;
}

interface AddCandidateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: AddCandidateFormData) => Promise<void>;
  isSubmitting: boolean;
  jobs: Job[];
}

const emptyForm: AddCandidateFormData = {
  jobId: "",
  name: "",
  email: "",
  phone: "",
  status: "applied",
  notes: "",
};

const fieldLabel = "mb-1.5 block text-[13px] font-semibold text-foreground";
const fieldClass =
  "h-11 w-full rounded-xl border border-border/70 bg-surface px-3.5 text-sm text-foreground outline-none transition placeholder:text-foreground/35 focus:border-[#8b5cf6]/60 focus:ring-2 focus:ring-[#8b5cf6]/15";
const selectClass = `${fieldClass} cursor-pointer appearance-none pr-10`;

function SelectChevron() {
  return (
    <svg
      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/45"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

export function AddCandidateModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  jobs,
}: AddCandidateModalProps) {
  const [form, setForm] = useState<AddCandidateFormData>(emptyForm);
  const [mounted, setMounted] = useState(false);

  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === form.jobId) ?? null,
    [form.jobId, jobs],
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setForm(emptyForm);
      return;
    }

    if (jobs.length === 1) {
      setForm((prev) => ({ ...prev, jobId: jobs[0].id }));
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose, jobs]);

  const update = <K extends keyof AddCandidateFormData>(
    key: K,
    value: AddCandidateFormData[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit(form);
  };

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="fixed inset-0 bg-black/25 backdrop-blur-md"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-candidate-title"
        className="animate-scale-in relative z-10 my-auto w-full max-w-[520px] rounded-[24px] border border-border/60 bg-surface p-6 shadow-[0_32px_80px_-24px_rgba(var(--shadow-color),0.5)] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="add-candidate-title" className="text-[22px] font-bold tracking-tight text-foreground">
          Add Candidate
        </h2>
        <p className="mt-1 max-w-[420px] text-[13px] leading-relaxed text-foreground/55">
          Add a referral or sourced profile to a role. They&apos;ll appear in the pipeline at the
          stage you choose.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <label htmlFor="add-candidate-job" className={`${fieldLabel} mb-0`}>
                Job <span className="text-rose-500">*</span>
              </label>
              {selectedJob ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    selectedJob.status === "published"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                  }`}
                >
                  {selectedJob.status}
                </span>
              ) : null}
            </div>
            <div className="relative">
              <select
                id="add-candidate-job"
                className={selectClass}
                value={form.jobId}
                onChange={(e) => update("jobId", e.target.value)}
                required
              >
                <option value="">Select a role...</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title}
                    {job.team ? ` · ${job.team}` : ""}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="add-candidate-name" className={fieldLabel}>
                Full name <span className="text-rose-500">*</span>
              </label>
              <input
                id="add-candidate-name"
                className={fieldClass}
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Alex Carter"
                required
                autoComplete="name"
              />
            </div>
            <div>
              <label htmlFor="add-candidate-email" className={fieldLabel}>
                Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="add-candidate-email"
                type="email"
                className={fieldClass}
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="alex@company.com"
                required
                autoComplete="email"
              />
            </div>
            <div>
              <label htmlFor="add-candidate-phone" className={fieldLabel}>
                Phone <span className="font-normal text-foreground/40">(optional)</span>
              </label>
              <input
                id="add-candidate-phone"
                type="tel"
                className={fieldClass}
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="+91 98765 43210"
                autoComplete="tel"
              />
            </div>
            <div>
              <label htmlFor="add-candidate-stage" className={fieldLabel}>
                Stage
              </label>
              <div className="relative">
                <select
                  id="add-candidate-stage"
                  className={selectClass}
                  value={form.status}
                  onChange={(e) => update("status", e.target.value)}
                >
                  {PIPELINE_STAGES.map((stage) => (
                    <option key={stage.key} value={stage.key}>
                      {stage.label}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="add-candidate-notes" className={fieldLabel}>
              Notes <span className="font-normal text-foreground/40">(optional)</span>
            </label>
            <textarea
              id="add-candidate-notes"
              rows={3}
              className={`${fieldClass} h-auto resize-none py-2.5`}
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Referral source, LinkedIn context, or screening notes..."
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-10 rounded-full bg-foreground/70 px-5 text-sm font-semibold text-background transition hover:bg-foreground/80 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !form.jobId}
              className="h-10 min-w-[140px] rounded-full bg-[#8b5cf6] px-5 text-sm font-semibold text-white transition hover:bg-[#7c3aed] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Adding…" : "Add Candidate"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
