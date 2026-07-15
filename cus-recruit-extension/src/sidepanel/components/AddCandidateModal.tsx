import { useState } from "react";
import { X } from "lucide-react";
import type { JobOption, PipelineStatus } from "@/lib/types";
import { PIPELINE_STATUSES } from "@/lib/types";

export type AddCandidateForm = {
  jobId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  phoneCountryCode: string;
  status: PipelineStatus;
  notes: string;
};

type Props = {
  jobs: JobOption[];
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (form: AddCandidateForm) => void;
};

export function AddCandidateModal({
  jobs,
  busy,
  error,
  onClose,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<AddCandidateForm>({
    jobId: jobs[0]?.id ?? "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    phoneCountryCode: "+46",
    status: "applied",
    notes: "",
  });

  function set<K extends keyof AddCandidateForm>(
    key: K,
    value: AddCandidateForm[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="fade-in absolute inset-0 z-40 flex flex-col bg-surface">
      <div className="flex items-start justify-between border-b border-border/70 px-4 py-3.5">
        <div>
          <p className="mb-0.5 text-[10px] font-semibold tracking-[0.12em] text-muted uppercase">
            New
          </p>
          <h2 className="text-[16px] font-semibold tracking-tight text-fg">
            Add candidate
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-muted transition hover:bg-surface-hover hover:text-fg"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>
      </div>

      <form
        className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 py-4"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(form);
        }}
      >
        <label className="block">
          <span className="field-label">Job</span>
          <select
            required
            value={form.jobId}
            onChange={(e) => set("jobId", e.target.value)}
            className="field-input"
          >
            <option value="" disabled>
              Select a job
            </option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <span className="field-label">First name</span>
            <input
              required
              value={form.firstName}
              onChange={(e) => set("firstName", e.target.value)}
              className="field-input"
            />
          </label>
          <label className="block">
            <span className="field-label">Last name</span>
            <input
              required
              value={form.lastName}
              onChange={(e) => set("lastName", e.target.value)}
              className="field-input"
            />
          </label>
        </div>

        <label className="block">
          <span className="field-label">Email</span>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            className="field-input"
          />
        </label>

        <label className="block">
          <span className="field-label">Phone</span>
          <div className="flex gap-2">
            <select
              value={form.phoneCountryCode}
              onChange={(e) => set("phoneCountryCode", e.target.value)}
              className="field-input w-[5.5rem] shrink-0"
            >
              <option value="+46">+46</option>
              <option value="+65">+65</option>
              <option value="+1">+1</option>
              <option value="+44">+44</option>
              <option value="+91">+91</option>
            </select>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              className="field-input min-w-0 flex-1"
            />
          </div>
        </label>

        <label className="block">
          <span className="field-label">Status</span>
          <select
            value={form.status}
            onChange={(e) => set("status", e.target.value as PipelineStatus)}
            className="field-input"
          >
            {PIPELINE_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="field-label">Notes</span>
          <textarea
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            className="field-input min-h-[5.5rem] resize-y"
            placeholder="Optional"
          />
        </label>

        {error ? <p className="alert-danger">{error}</p> : null}

        <button
          type="submit"
          disabled={busy || !form.jobId}
          className="btn-primary mt-auto w-full py-2.5"
        >
          {busy ? "Saving…" : "Create candidate"}
        </button>
      </form>
    </div>
  );
}
