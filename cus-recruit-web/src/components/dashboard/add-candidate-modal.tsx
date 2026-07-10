"use client";

import { FormEvent, useEffect, useState } from "react";

import { PIPELINE_STAGES } from "@/lib/stages";
import type { Job } from "@/lib/types";
import { btnPrimary, btnSecondary, inputClass, modalOverlay, modalPanel } from "@/lib/ui";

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

export function AddCandidateModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  jobs,
}: AddCandidateModalProps) {
  const [form, setForm] = useState<AddCandidateFormData>(emptyForm);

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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit(form);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px]"
      />

      <div className="modal-panel animate-scale-in relative w-full max-w-lg overflow-hidden rounded-2xl">
        <div className="border-b border-border/60 bg-gradient-to-r from-secondary/60 to-surface px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Manual entry
          </p>
          <h2 className="mt-1 text-xl font-semibold text-foreground">Add candidate</h2>
          <p className="mt-1 text-sm text-foreground/55">
            Attach a candidate directly to a job — useful for referrals and sourced profiles.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label className="text-sm font-medium text-foreground/80">Job</label>
            <select
              className={`${inputClass} mt-1.5`}
              value={form.jobId}
              onChange={(e) => setForm((prev) => ({ ...prev, jobId: e.target.value }))}
              required
            >
              <option value="">Select a job</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-foreground/80">Full name</label>
              <input
                className={`${inputClass} mt-1.5`}
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground/80">Email</label>
              <input
                type="email"
                className={`${inputClass} mt-1.5`}
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-foreground/80">Phone</label>
              <input
                className={`${inputClass} mt-1.5`}
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground/80">Stage</label>
              <select
                className={`${inputClass} mt-1.5`}
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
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
            <label className="text-sm font-medium text-foreground/80">Notes</label>
            <textarea
              className={`${inputClass} mt-1.5 min-h-[88px] resize-y`}
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Referral from hiring manager, sourced on LinkedIn, etc."
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-foreground/60 transition hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={btnPrimary}
            >
              {isSubmitting ? "Adding…" : "Add candidate"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
