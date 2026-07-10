"use client";

import { FormEvent, useEffect, useState } from "react";

export type CreateJobFormData = {
  title: string;
  team: string;
  description: string;
  location: string;
  workType: "remote" | "hybrid" | "onsite";
  employmentType: "full-time" | "part-time" | "contract";
  salaryRange: string;
  recruiter: string;
  requirementTags: string[];
  status: "draft" | "published";
};

const emptyForm: CreateJobFormData = {
  title: "",
  team: "",
  description: "",
  location: "",
  workType: "hybrid",
  employmentType: "full-time",
  salaryRange: "",
  recruiter: "",
  requirementTags: [],
  status: "draft",
};

interface CreateJobPanelProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateJobFormData) => Promise<void>;
  isSubmitting: boolean;
}

const inputClass =
  "w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-foreground/35 focus:border-primary focus:ring-2 focus:ring-primary/15";

const labelClass = "text-sm font-medium text-foreground/80";

export function CreateJobPanel({
  open,
  onClose,
  onSubmit,
  isSubmitting,
}: CreateJobPanelProps) {
  const [form, setForm] = useState<CreateJobFormData>(emptyForm);
  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const update = <K extends keyof CreateJobFormData>(
    key: K,
    value: CreateJobFormData[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const addTag = () => {
    const next = tagInput.trim();
    if (!next || form.requirementTags.includes(next)) return;
    update("requirementTags", [...form.requirementTags, next]);
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    update(
      "requirementTags",
      form.requirementTags.filter((item) => item !== tag),
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSubmit(form);
    setForm(emptyForm);
    setTagInput("");
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close panel"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px] transition"
      />

      <aside className="animate-fade-up relative flex h-full w-full max-w-lg flex-col border-l border-border bg-white shadow-[-8px_0_40px_-12px_rgba(15,23,42,0.15)]">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Create job</h2>
            <p className="mt-0.5 text-sm text-foreground/50">
              Fill in the role details below
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-content-center rounded-lg text-foreground/45 transition hover:bg-muted hover:text-foreground"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
            <fieldset className="space-y-4">
              <legend className="text-xs font-semibold uppercase tracking-wider text-foreground/40">
                Role details
              </legend>

              <div className="space-y-1.5">
                <label htmlFor="title" className={labelClass}>
                  Job title <span className="text-primary">*</span>
                </label>
                <input
                  id="title"
                  required
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  placeholder="Senior Frontend Engineer"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="team" className={labelClass}>
                  Department / Team <span className="text-primary">*</span>
                </label>
                <input
                  id="team"
                  required
                  value={form.team}
                  onChange={(e) => update("team", e.target.value)}
                  placeholder="Engineering"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="description" className={labelClass}>
                  Role description <span className="text-primary">*</span>
                </label>
                <textarea
                  id="description"
                  required
                  rows={5}
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  placeholder="Describe responsibilities, requirements, and team context..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tags" className={labelClass}>
                  Requirement tags
                </label>
                <div className="flex gap-2">
                  <input
                    id="tags"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="TypeScript, React, 5+ years"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="shrink-0 rounded-lg border border-border px-3 text-sm font-medium text-foreground/70 transition hover:bg-muted"
                  >
                    Add
                  </button>
                </div>
                {form.requirementTags.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {form.requirementTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-primary transition hover:bg-secondary/80"
                      >
                        {tag}
                        <span aria-hidden>×</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </fieldset>

            <fieldset className="space-y-4">
              <legend className="text-xs font-semibold uppercase tracking-wider text-foreground/40">
                Location & compensation
              </legend>

              <div className="space-y-1.5">
                <label htmlFor="location" className={labelClass}>
                  Location <span className="text-primary">*</span>
                </label>
                <input
                  id="location"
                  required
                  value={form.location}
                  onChange={(e) => update("location", e.target.value)}
                  placeholder="Bengaluru, India"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="workType" className={labelClass}>
                    Work type
                  </label>
                  <select
                    id="workType"
                    value={form.workType}
                    onChange={(e) =>
                      update("workType", e.target.value as CreateJobFormData["workType"])
                    }
                    className={inputClass}
                  >
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="employmentType" className={labelClass}>
                    Employment type
                  </label>
                  <select
                    id="employmentType"
                    value={form.employmentType}
                    onChange={(e) =>
                      update(
                        "employmentType",
                        e.target.value as CreateJobFormData["employmentType"],
                      )
                    }
                    className={inputClass}
                  >
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="contract">Contract</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="salaryRange" className={labelClass}>
                  Salary range
                </label>
                <input
                  id="salaryRange"
                  value={form.salaryRange}
                  onChange={(e) => update("salaryRange", e.target.value)}
                  placeholder="25 – 35 LPA"
                  className={inputClass}
                />
              </div>
            </fieldset>

            <fieldset className="space-y-4">
              <legend className="text-xs font-semibold uppercase tracking-wider text-foreground/40">
                Publishing
              </legend>

              <div className="space-y-1.5">
                <label htmlFor="recruiter" className={labelClass}>
                  Assigned recruiter
                </label>
                <input
                  id="recruiter"
                  value={form.recruiter}
                  onChange={(e) => update("recruiter", e.target.value)}
                  placeholder="Priya Sharma"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="status" className={labelClass}>
                  Listing status
                </label>
                <select
                  id="status"
                  value={form.status}
                  onChange={(e) =>
                    update("status", e.target.value as CreateJobFormData["status"])
                  }
                  className={inputClass}
                >
                  <option value="draft">Draft — not visible publicly</option>
                  <option value="published">Published — live on career site</option>
                </select>
              </div>
            </fieldset>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border bg-muted/40 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-foreground/60 transition hover:text-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white shadow-[0_4px_14px_-4px_rgba(79,70,229,0.5)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Creating..." : "Create job"}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
