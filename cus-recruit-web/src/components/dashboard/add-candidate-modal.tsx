"use client";

import { FormEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { PIPELINE_STAGES } from "@/lib/stages";
import type { Job } from "@/lib/types";
import { btnPrimary, btnSecondary, inputClass } from "@/lib/ui";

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

const fieldLabel =
  "mb-1.5 block text-sm font-medium text-foreground";

export function AddCandidateModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  jobs,
}: AddCandidateModalProps) {
  const [form, setForm] = useState<AddCandidateFormData>(emptyForm);

  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === form.jobId) ?? null,
    [form.jobId, jobs],
  );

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
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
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

  const overlayRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // #region agent log
  useLayoutEffect(() => {
    if (!open) return;
    const overlay = overlayRef.current;
    const dialog = dialogRef.current;
    if (!overlay || !dialog) return;

    const measure = () => {
      const o = overlay.getBoundingClientRect();
      const d = dialog.getBoundingClientRect();
      const cs = getComputedStyle(overlay);
      const ancestorInfo: Array<{
        tag: string;
        className: string;
        transform: string;
        filter: string;
      }> = [];
      let el: HTMLElement | null = overlay.parentElement;
      while (el && ancestorInfo.length < 8) {
        const s = getComputedStyle(el);
        if (s.transform !== "none" || s.filter !== "none" || s.perspective !== "none") {
          ancestorInfo.push({
            tag: el.tagName,
            className: el.className?.toString?.().slice(0, 120) ?? "",
            transform: s.transform,
            filter: s.filter,
          });
        }
        el = el.parentElement;
      }
      const viewportCenterY = window.innerHeight / 2;
      const dialogCenterY = d.top + d.height / 2;
      fetch("http://127.0.0.1:7675/ingest/3f4cd4ba-7857-4464-a165-2f6c7a861304", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Debug-Session-Id": "cbf0f6",
        },
        body: JSON.stringify({
          sessionId: "cbf0f6",
          runId: "pre-fix",
          hypothesisId: "A-B-C-D-E",
          location: "add-candidate-modal.tsx:measure",
          message: "Modal vertical geometry",
          data: {
            viewportH: window.innerHeight,
            viewportW: window.innerWidth,
            overlay: { top: o.top, height: o.height, bottom: o.bottom },
            dialog: { top: d.top, height: d.height, bottom: d.bottom },
            dialogCenterY,
            viewportCenterY,
            offsetFromCenter: dialogCenterY - viewportCenterY,
            overlayAlignItems: cs.alignItems,
            overlayJustifyContent: cs.justifyContent,
            overlayDisplay: cs.display,
            overlayPosition: cs.position,
            dialogTransform: getComputedStyle(dialog).transform,
            transformedAncestors: ancestorInfo,
          },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
    };

    measure();
    requestAnimationFrame(measure);
  }, [open]);
  // #endregion

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-candidate-title"
        className="animate-scale-in absolute inset-0 mx-auto overflow-auto flex w-full max-w-2xl flex-col rounded-2xl border border-border bg-surface shadow-[0_24px_80px_-20px_rgba(var(--shadow-color),0.55)]"
      >
        <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-5 sm:px-8 sm:py-6">
          <div className="min-w-0">
            <h2
              id="add-candidate-title"
              className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
            >
              Add candidate
            </h2>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-foreground/55">
              Add a referral or sourced profile to a role. They’ll appear in the
              pipeline at the stage you choose.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-content-center rounded-xl border border-border bg-muted/40 text-foreground/50 transition hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="space-y-6 px-6 py-6 sm:px-8 sm:py-7">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label htmlFor="add-candidate-job" className={fieldLabel + " mb-0"}>
                  Job <span className="text-primary">*</span>
                </label>
                {selectedJob ? (
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                      selectedJob.status === "published"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                    }`}
                  >
                    {selectedJob.status}
                  </span>
                ) : null}
              </div>
              <select
                id="add-candidate-job"
                className={inputClass}
                value={form.jobId}
                onChange={(e) => update("jobId", e.target.value)}
                required
              >
                <option value="">Select a role…</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title}
                    {job.team ? ` · ${job.team}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="add-candidate-name" className={fieldLabel}>
                  Full name <span className="text-primary">*</span>
                </label>
                <input
                  id="add-candidate-name"
                  className={inputClass}
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Alex Carter"
                  required
                  autoComplete="name"
                />
              </div>
              <div>
                <label htmlFor="add-candidate-email" className={fieldLabel}>
                  Email <span className="text-primary">*</span>
                </label>
                <input
                  id="add-candidate-email"
                  type="email"
                  className={inputClass}
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="alex@company.com"
                  required
                  autoComplete="email"
                />
              </div>
              <div>
                <label htmlFor="add-candidate-phone" className={fieldLabel}>
                  Phone{" "}
                  <span className="font-normal text-foreground/40">(optional)</span>
                </label>
                <input
                  id="add-candidate-phone"
                  type="tel"
                  className={inputClass}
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
                <select
                  id="add-candidate-stage"
                  className={inputClass}
                  value={form.status}
                  onChange={(e) => update("status", e.target.value)}
                >
                  {PIPELINE_STAGES.map((stage) => (
                    <option key={stage.key} value={stage.key}>
                      {stage.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="add-candidate-notes" className={fieldLabel}>
                Notes{" "}
                <span className="font-normal text-foreground/40">(optional)</span>
              </label>
              <textarea
                id="add-candidate-notes"
                rows={3}
                className={`${inputClass} resize-none`}
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Referral source, LinkedIn context, or screening notes…"
              />
            </div>
          </div>

          <footer className="flex flex-col-reverse gap-3 border-t border-border bg-muted/25 px-6 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-8">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className={`${btnSecondary} w-full sm:w-auto`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !form.jobId}
              className={`${btnPrimary} w-full sm:w-auto sm:min-w-[160px]`}
            >
              {isSubmitting ? "Adding…" : "Add candidate"}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
