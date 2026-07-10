"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

interface PublicApplicationFormProps {
  tenantSlug: string;
  jobId: string;
}

export function PublicApplicationForm({
  tenantSlug,
  jobId,
}: PublicApplicationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [responseMessage, setResponseMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleApply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setResponseMessage("");
    setIsSuccess(false);

    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set("tenantSlug", tenantSlug);
    formData.set("jobId", jobId);

    const response = await fetch("/api/jobs/apply", {
      method: "POST",
      body: formData,
    });

    const data = (await response.json()) as { message: string };
    setResponseMessage(data.message);
    setIsSuccess(response.ok);

    if (response.ok) {
      form.reset();
    }
    setIsSubmitting(false);
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-foreground/35 focus:border-primary focus:ring-2 focus:ring-primary/15";

  return (
    <form
      onSubmit={handleApply}
      className="surface-elevated space-y-5 rounded-xl border border-border p-6"
    >
      <div>
        <h2 className="text-lg font-semibold text-foreground">Apply for this role</h2>
        <p className="mt-1 text-sm text-foreground/50">
          Complete your profile and upload your resume.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground/80">Full name</label>
          <input name="name" required placeholder="Jane Doe" className={inputClass} />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground/80">Email</label>
          <input
            name="email"
            type="email"
            required
            placeholder="jane@company.com"
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground/80">Phone number</label>
        <input
          name="phone"
          required
          placeholder="+91 98765 43210"
          className={inputClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="resume" className="text-sm font-medium text-foreground/80">
          Resume
        </label>
        <label
          htmlFor="resume"
          className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted px-4 py-8 text-center transition hover:border-primary/30 hover:bg-secondary/50"
        >
          <svg className="mb-2 h-6 w-6 text-foreground/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <span className="text-sm text-foreground/50">
            Drop your resume here, or{" "}
            <span className="font-semibold text-primary">browse</span>
          </span>
          <input
            id="resume"
            name="resume"
            type="file"
            accept=".pdf,.doc,.docx"
            className="sr-only"
          />
        </label>
      </div>

      <p className="text-xs leading-5 text-foreground/45">
        Your data is handled securely. Read our{" "}
        <Link href="/privacy" className="font-medium text-primary hover:underline">
          Privacy Policy
        </Link>
        .
      </p>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_-4px_rgba(79,70,229,0.5)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Submitting..." : "Submit application"}
      </button>

      {responseMessage && (
        <p
          className={`text-center text-sm font-medium ${
            isSuccess ? "text-emerald-600" : "text-rose-600"
          }`}
        >
          {responseMessage}
        </p>
      )}
    </form>
  );
}
