"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

const TOPICS = [
  "Getting started",
  "Jobs & pipeline",
  "Career site",
  "Integrations",
  "Billing & pricing",
  "Other",
];

const PLACEHOLDER_GRAY = "#9ca3af";

const fieldClass =
  "w-full rounded-xl border border-border bg-white px-4 py-3.5 text-[15px] outline-none transition hover:border-foreground/20 focus:border-primary focus:ring-2 focus:ring-primary/25";

const inputClass = `${fieldClass} text-foreground placeholder:text-[#9ca3af]`;

export function HelpContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [topic, setTopic] = useState("");

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-border bg-white px-8 py-12 text-center">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
          ✓
        </div>
        <h3 className="mt-5 text-xl font-semibold text-foreground">Thanks — message received</h3>
        <p className="mt-2 max-w-sm text-sm text-foreground/60">
          Our support team will get back to you as soon as possible.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-95"
        >
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 w-full">
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="firstName"
          type="text"
          required
          placeholder="First name *"
          aria-label="First name"
          className={inputClass}
        />
        <input
          name="lastName"
          type="text"
          required
          placeholder="Last name *"
          aria-label="Last name"
          className={inputClass}
        />
      </div>

      <div className="mt-6 space-y-6">
        <input
          name="email"
          type="email"
          required
          placeholder="Work email *"
          aria-label="Work email"
          className={inputClass}
        />
        <input
          name="company"
          type="text"
          required
          placeholder="Company *"
          aria-label="Company"
          className={inputClass}
        />
        <select
          name="topic"
          required
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          aria-label="Topic"
          className={`${fieldClass} appearance-none`}
          style={{ color: topic ? undefined : PLACEHOLDER_GRAY }}
        >
          <option value="" disabled>
            Topic *
          </option>
          {TOPICS.map((t) => (
            <option key={t} value={t} style={{ color: "#1a1a1a" }}>
              {t}
            </option>
          ))}
        </select>
        <textarea
          name="message"
          required
          rows={4}
          placeholder="How can we help? *"
          aria-label="Message"
          className={`${inputClass} resize-y min-h-[120px]`}
        />
      </div>

      <label className="mt-5 flex items-start gap-3 text-[13px] leading-relaxed text-foreground/55">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-[var(--primary)]"
        />
        <span>
          I agree to the{" "}
          <Link href="/privacy" className="font-medium text-foreground underline-offset-2 hover:underline">
            Privacy Policy
          </Link>{" "}
          and consent to being contacted about CUS Tech.
        </span>
      </label>

      <button
        type="submit"
        className="mt-6 w-full rounded-full bg-primary py-4 text-[15px] font-semibold text-primary-foreground transition hover:brightness-95"
      >
        Get help
      </button>
    </form>
  );
}
