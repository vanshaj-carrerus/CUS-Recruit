"use client";

import { FormEvent, useState } from "react";

type CreateJobPayload = {
  title: string;
  description: string;
  salaryRange: string;
  location: string;
  status: "draft" | "published";
};

const initialState: CreateJobPayload = {
  title: "",
  description: "",
  salaryRange: "",
  location: "",
  status: "draft",
};

export function CreateJobForm() {
  const [formData, setFormData] = useState<CreateJobPayload>(initialState);
  const [message, setMessage] = useState<string>("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Stubbed request flow until job create API is wired.
    await new Promise((resolve) => setTimeout(resolve, 300));
    setMessage(`Job "${formData.title}" is ready to be saved.`);
    setFormData(initialState);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-7 shadow-[0_20px_60px_-45px_rgba(var(--shadow-color),0.5)]"
    >
      <div className="mb-6 border-b border-border pb-4">
        <h2 className="text-xl font-semibold text-primary">Create Job Listing</h2>
        <p className="mt-1 text-sm text-foreground/65">
          Configure a role card that can be instantly published to your public
          portal.
        </p>
      </div>

      <div className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium text-primary">Job title</label>
          <input
            required
            placeholder="Senior Frontend Engineer"
            value={formData.title}
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, title: event.target.value }))
            }
            className="w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <p className="text-xs text-foreground/55">
            Use a clear title candidates can quickly recognize.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-primary">
            Role description
          </label>
          <textarea
            required
            placeholder="Describe responsibilities, outcomes, and team context."
            rows={6}
            value={formData.description}
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, description: event.target.value }))
            }
            className="w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-primary">Location</label>
            <input
              placeholder="Bengaluru, Hybrid"
              value={formData.location}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, location: event.target.value }))
              }
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-primary">
              Salary range
            </label>
            <input
              placeholder="20 - 30 LPA"
              value={formData.salaryRange}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, salaryRange: event.target.value }))
              }
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-primary">
            Listing status
          </label>
          <select
            value={formData.status}
            onChange={(event) =>
              setFormData((prev) => ({
                ...prev,
                status: event.target.value as CreateJobPayload["status"],
              }))
            }
            className="w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>

      <div className="mt-7 flex items-center gap-4 border-t border-border pt-5">
        <button
          type="submit"
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 hover:opacity-95"
        >
          Save Job Listing
        </button>
        {message ? <p className="text-sm text-primary">{message}</p> : null}
      </div>
    </form>
  );
}
