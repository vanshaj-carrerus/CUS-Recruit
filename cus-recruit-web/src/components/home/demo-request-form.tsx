"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

const LOCATIONS = [
  "India",
  "United States",
  "United Kingdom",
  "Sweden",
  "Germany",
  "United Arab Emirates",
  "Singapore",
  "Other",
];

const EMPLOYEE_COUNTS = ["1–10", "11–50", "51–200", "201–1000", "1000+"];

const PLACEHOLDER_GRAY = "#9ca3af";

const fieldClass =
  "w-full rounded-xl border border-border bg-white px-4 py-3.5 text-[15px] outline-none transition hover:border-foreground/20 focus:border-primary focus:ring-2 focus:ring-primary/25";

const inputClass = `${fieldClass} text-foreground placeholder:text-[#9ca3af]`;

export function DemoRequestForm() {
  const [submitted, setSubmitted] = useState(false);
  const [location, setLocation] = useState("");
  const [employees, setEmployees] = useState("");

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
        <h3 className="mt-5 text-xl font-semibold text-foreground">Thanks — we got your request</h3>
        <p className="mt-2 max-w-sm text-sm text-foreground/60">
          Our team will reach out shortly to schedule your demo of CUS Tech.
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
    <form onSubmit={onSubmit} className="w-full  mt-10">
      <div className="grid gap-3 mt-6 sm:grid-cols-2">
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
          name="company"
          type="text"
          required
          placeholder="Company *"
          aria-label="Company"
          className={inputClass}
        />
        <input
          name="email"
          type="email"
          required
          placeholder="Company email *"
          aria-label="Company email"
          className={inputClass}
        />
        <select
          name="location"
          required
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          aria-label="Company location"
          className={`${fieldClass} appearance-none`}
          style={{ color: location ? undefined : PLACEHOLDER_GRAY }}
        >
          <option value="" disabled>
            Company location *
          </option>
          {LOCATIONS.map((c) => (
            <option key={c} value={c} style={{ color: "#1a1a1a" }}>
              {c}
            </option>
          ))}
        </select>
        <input
          name="phone"
          type="tel"
          required
          placeholder="Phone *"
          aria-label="Phone"
          className={inputClass}
        />
        <select
          name="employees"
          required
          value={employees}
          onChange={(e) => setEmployees(e.target.value)}
          aria-label="Number of employees"
          className={`${fieldClass} appearance-none`}
          style={{ color: employees ? undefined : PLACEHOLDER_GRAY }}
        >
          <option value="" disabled>
            Number of employees *
          </option>
          {EMPLOYEE_COUNTS.map((c) => (
            <option key={c} value={c} style={{ color: "#1a1a1a" }}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <label className="mt-5 flex items-start gap-3 text-[13px] leading-relaxed text-foreground/55">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-[var(--primary)]"
        />
        <span>
          By submitting this form, you give us permission to contact you by phone and email. For more
          information, read our{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
            Privacy policy
          </Link>
          .
        </span>
      </label>

      <button
        type="submit"
        className="mt-6 w-full rounded-full bg-primary py-4 text-[15px] font-semibold text-primary-foreground transition hover:brightness-95"
      >
        Get a demo
      </button>
    </form>
  );
}
