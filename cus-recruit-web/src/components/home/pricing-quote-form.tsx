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

const fieldClass =
  "w-full rounded-[10px] border border-[#e7e6ec] bg-white px-3.5 py-3 text-[13px] text-[#1c1b22] outline-none transition placeholder:text-[#5e5c68] hover:border-[#c9bbf9] focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/20";

export function PricingQuoteForm() {
  const [submitted, setSubmitted] = useState(false);
  const [location, setLocation] = useState("");
  const [employees, setEmployees] = useState("");

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[22px] border border-[#e7e6ec] bg-white px-8 py-12 text-center">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-[#8b5cf6] text-2xl font-bold text-white">
          ✓
        </div>
        <h3 className="mt-5 text-xl font-bold tracking-[-0.03em]">Thanks — we got your request</h3>
        <p className="mt-2 max-w-sm text-sm text-[#5e5c68]">
          Our team will reach out shortly with a tailored quote for your hiring needs.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex rounded-full bg-[#8b5cf6] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#7a48ee]"
        >
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-3 rounded-[22px] border border-[#e7e6ec] bg-white p-6 sm:p-8"
    >
      <div className="flex flex-col gap-1.5 pb-2">
        <span className="text-[22px] font-bold tracking-[-0.03em]">Get a quote</span>
        <span className="text-[13px] leading-[1.5] text-[#5e5c68]">
          Tell us about your hiring volume and we’ll put together a plan that fits.
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input name="firstName" type="text" required placeholder="First name *" aria-label="First name" className={fieldClass} />
        <input name="lastName" type="text" required placeholder="Last name *" aria-label="Last name" className={fieldClass} />
      </div>
      <input name="company" type="text" required placeholder="Company *" aria-label="Company" className={fieldClass} />
      <input name="email" type="email" required placeholder="Company email *" aria-label="Company email" className={fieldClass} />
      <select
        name="location"
        required
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        aria-label="Company location"
        className={`${fieldClass} ${location ? "" : "text-[#5e5c68]"}`}
      >
        <option value="" disabled>
          Company location *
        </option>
        {LOCATIONS.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <input name="phone" type="tel" required placeholder="Phone *" aria-label="Phone" className={fieldClass} />
      <select
        name="employees"
        required
        value={employees}
        onChange={(e) => setEmployees(e.target.value)}
        aria-label="Number of employees"
        className={`${fieldClass} ${employees ? "" : "text-[#5e5c68]"}`}
      >
        <option value="" disabled>
          Number of employees *
        </option>
        {EMPLOYEE_COUNTS.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <label className="flex items-start gap-2.5 py-1.5 text-[11px] leading-[1.5] text-[#5e5c68]">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#8b5cf6]" />
        <span>
          By submitting this form, you give us permission to contact you by phone and email. Read
          our{" "}
          <Link href="/privacy" className="text-[#8b5cf6] hover:underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <button
        type="submit"
        className="self-start rounded-full bg-[#8b5cf6] px-5 py-3 text-[13px] font-bold text-white transition hover:bg-[#7a48ee]"
      >
        Get a quote →
      </button>
    </form>
  );
}
