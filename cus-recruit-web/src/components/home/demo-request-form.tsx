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
  "w-full rounded-[10px] border border-[#e7e6ec] bg-white px-4 py-3.5 text-[15px] text-[#1c1b22] outline-none transition placeholder:text-[#5e5c68] hover:border-[#c9bbf9] focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/20";

const labelClass = "text-[13px] font-semibold text-[#5e5c68]";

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
      <div className="flex min-h-[520px] flex-col items-center justify-center rounded-[22px] border border-[#e7e6ec] bg-white px-8 py-12 text-center shadow-[0_20px_50px_rgba(28,27,34,0.06)]">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-[#8b5cf6] text-2xl font-bold text-white">
          ✓
        </div>
        <h3 className="mt-5 text-xl font-bold tracking-[-0.03em]">Thanks — we got your request</h3>
        <p className="mt-2 max-w-sm text-sm text-[#5e5c68]">
          Our team will reach out within one business day to schedule your CUS Recruit demo.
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
      className="flex flex-col gap-5 rounded-[24px] border border-[#e7e6ec] bg-white p-7 shadow-[0_20px_50px_rgba(28,27,34,0.06)] sm:p-10"
    >
      <div className="flex flex-col gap-1.5 pb-1">
        <span className="text-[28px] font-bold tracking-[-0.03em]">Book your demo</span>
        <span className="text-[15px] leading-[1.5] text-[#5e5c68]">
          Fill in your details and we’ll get back to you within one business day.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>First name *</span>
          <input name="firstName" type="text" required placeholder="Jane" className={fieldClass} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Last name *</span>
          <input name="lastName" type="text" required placeholder="Doe" className={fieldClass} />
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>Company *</span>
        <input name="company" type="text" required placeholder="Acme Inc." className={fieldClass} />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>Company email *</span>
        <input name="email" type="email" required placeholder="jane@company.com" className={fieldClass} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Phone *</span>
          <input name="phone" type="tel" required placeholder="+1 555 000 0000" className={fieldClass} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Company location *</span>
          <select
            name="location"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={`${fieldClass} ${location ? "" : "text-[#5e5c68]"}`}
          >
            <option value="" disabled>
              Select country
            </option>
            {LOCATIONS.map((c) => (
              <option key={c} value={c} className="text-[#1c1b22]">
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className={labelClass}>Number of employees *</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Number of employees">
          {EMPLOYEE_COUNTS.map((c) => {
            const on = employees === c;
            return (
              <label
                key={c}
                className={`cursor-pointer rounded-full border px-5 py-2.5 text-[14px] font-semibold transition ${
                  on
                    ? "border-[#8b5cf6] bg-[#8b5cf6] text-white"
                    : "border-[#e7e6ec] bg-white text-[#5e5c68] hover:border-[#c9bbf9] hover:text-[#1c1b22]"
                }`}
              >
                <input
                  type="radio"
                  name="employees"
                  value={c}
                  required
                  checked={on}
                  onChange={() => setEmployees(c)}
                  className="sr-only"
                />
                {c}
              </label>
            );
          })}
        </div>
      </div>

      <label className="flex items-start gap-2.5 py-1 text-[13px] leading-[1.5] text-[#5e5c68]">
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
        className="w-full rounded-full bg-[#8b5cf6] py-4 text-[16px] font-bold text-white transition hover:bg-[#7a48ee] active:scale-[0.99]"
      >
        Book a demo →
      </button>
    </form>
  );
}
