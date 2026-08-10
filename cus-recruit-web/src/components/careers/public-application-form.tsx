"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
} from "react";
import Link from "next/link";

import { uploadFileToR2 } from "@/lib/client-r2-upload";
import {
  getFieldMode,
  mergeJobSettings,
  resolveScreeningQuestions,
  salaryMaxForCurrency,
  salaryStepForCurrency,
  SALARY_CURRENCIES,
  type FieldMode,
  type JobSettings,
  type ScreeningQuestion,
} from "@/lib/job-settings";

const PHONE_COUNTRIES = [
  { code: "+91", flag: "🇮🇳", label: "IN" },
  { code: "+65", flag: "🇸🇬", label: "SG" },
  { code: "+60", flag: "🇲🇾", label: "MY" },
  { code: "+1", flag: "🇺🇸", label: "US" },
  { code: "+44", flag: "🇬🇧", label: "UK" },
  { code: "+971", flag: "🇦🇪", label: "AE" },
] as const;

interface PublicApplicationFormProps {
  tenantSlug: string;
  tenantName: string;
  jobId: string;
  jobTitle: string;
  jobTeam?: string;
  jobLocation?: string;
  jobSalaryRange?: string;
  /** @deprecated Skills are extracted from the resume by AI; kept for caller compatibility. */
  requirementTags?: string[];
  settings?: JobSettings;
  variant?: "standalone" | "embedded";
}

function isFieldVisible(mode: FieldMode) {
  return mode !== "off";
}

function isFieldRequired(mode: FieldMode) {
  return mode === "mandatory";
}

function RequiredMark() {
  return <span className="text-red-400"> *</span>;
}

function InfoBanner({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-lg bg-[#e8dcc8] px-4 py-3 text-sm leading-6 text-[#3d3429]">
      <span className="mt-0.5 shrink-0" aria-hidden>
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
            clipRule="evenodd"
          />
        </svg>
      </span>
      <p>{children}</p>
    </div>
  );
}

function ChoiceCard({
  selected,
  children,
  onClick,
}: {
  selected: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
        selected
          ? "border-white bg-white text-neutral-900 shadow-sm"
          : "border-white/15 bg-white text-neutral-900 hover:border-white/40"
      }`}
    >
      <span className="flex items-center gap-3">
        <span
          className={`grid h-4 w-4 shrink-0 place-content-center rounded-full border ${
            selected ? "border-neutral-900" : "border-neutral-400"
          }`}
          aria-hidden
        >
          {selected ? (
            <span className="h-2 w-2 rounded-full bg-neutral-900" />
          ) : null}
        </span>
        {children}
      </span>
    </button>
  );
}

function CheckboxCard({
  selected,
  children,
  onClick,
}: {
  selected: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl border border-white/15 bg-white px-4 py-3 text-left text-sm font-medium text-neutral-900 transition hover:border-white/40"
    >
      <span className="flex items-center gap-3">
        <span
          className={`grid h-4 w-4 shrink-0 place-content-center rounded border ${
            selected
              ? "border-neutral-900 bg-neutral-900 text-white"
              : "border-neutral-400 bg-white"
          }`}
          aria-hidden
        >
          {selected ? (
            <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
              <path
                d="M2.5 6.5L5 9l4.5-5.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : null}
        </span>
        {children}
      </span>
    </button>
  );
}

function FileDropzone({
  id,
  label,
  accept,
  multiple,
  files,
  onChange,
  required,
}: {
  id: string;
  label: string;
  accept: string;
  multiple?: boolean;
  files: File[];
  onChange: (files: File[]) => void;
  required?: boolean;
}) {
  const [dragging, setDragging] = useState(false);

  const handleFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const next = Array.from(list);
    onChange(multiple ? [...files, ...next] : next.slice(0, 1));
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-white">
        {label}
        {required ? <RequiredMark /> : null}
      </label>
      <label
        htmlFor={id}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed bg-white px-4 py-8 text-center transition ${
          dragging ? "border-neutral-900 bg-neutral-50" : "border-neutral-300"
        }`}
      >
        {files.length > 0 ? (
          <div className="space-y-1">
            {files.map((file) => (
              <p key={`${file.name}-${file.size}`} className="text-sm font-medium text-neutral-800">
                {file.name}
              </p>
            ))}
            <p className="text-xs text-neutral-500">Click or drop to replace</p>
          </div>
        ) : (
          <p className="text-sm text-neutral-500">
            Drop your file or{" "}
            <span className="font-semibold text-neutral-800">upload</span>
          </p>
        )}
        <input
          id={id}
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            handleFiles(event.target.files)
          }
        />
      </label>
    </div>
  );
}

function RangeQuestion({
  question,
  value,
  onChange,
  currency,
  onCurrencyChange,
  currencies,
  period,
  onPeriodChange,
}: {
  question: ScreeningQuestion;
  value: number;
  onChange: (value: number) => void;
  currency?: string;
  onCurrencyChange?: (currency: string) => void;
  currencies?: readonly string[];
  period?: "monthly" | "yearly";
  onPeriodChange?: (period: "monthly" | "yearly") => void;
}) {
  const min = question.min ?? 0;
  const isSalary = question.id === "expected_salary";
  const activeCurrency = currency || question.unit || "";
  const max = isSalary
    ? salaryMaxForCurrency(activeCurrency || "USD")
    : (question.max ?? 100);
  const step = isSalary
    ? salaryStepForCurrency(activeCurrency || "USD")
    : (question.step ?? 1);
  const unitLabel = isSalary ? activeCurrency : (question.unit ?? "");
  const clamp = (next: number) =>
    Math.min(max, Math.max(min, Math.round(next)));
  const sliderValue = clamp(Number.isFinite(value) ? value : min);

  const handleTypedChange = (raw: string) => {
    const cleaned = raw.replace(/[^\d.]/g, "");
    if (cleaned === "" || cleaned === ".") {
      onChange(min);
      return;
    }
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed)) return;
    onChange(clamp(parsed));
  };

  return (
    <div className="space-y-4 rounded-2xl bg-white px-5 py-5 text-neutral-900">
      <div className="space-y-3">
        <p className="text-sm font-medium">
          {question.label}
          {question.required ? <RequiredMark /> : null}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            step={step}
            value={sliderValue}
            onChange={(event) => handleTypedChange(event.target.value)}
            onBlur={() => onChange(sliderValue)}
            className="w-36 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-2xl font-semibold tracking-tight text-neutral-900 outline-none focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200"
            aria-label={question.label}
          />
          {isSalary && currencies && onCurrencyChange ? (
            <select
              value={activeCurrency}
              onChange={(event) => onCurrencyChange(event.target.value)}
              className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm font-semibold text-neutral-900 outline-none focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200"
              aria-label="Salary currency"
            >
              {currencies.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          ) : unitLabel ? (
            <span className="text-lg font-semibold text-neutral-600">{unitLabel}</span>
          ) : null}
          {isSalary && onPeriodChange ? (
            <select
              value={period ?? "yearly"}
              onChange={(event) =>
                onPeriodChange(
                  event.target.value === "monthly" ? "monthly" : "yearly",
                )
              }
              className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm font-semibold text-neutral-900 outline-none focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200"
              aria-label="Salary period"
            >
              <option value="yearly">Per year</option>
              <option value="monthly">Per month</option>
            </select>
          ) : null}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={sliderValue}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-neutral-900"
      />
      <div className="flex justify-between text-xs text-neutral-400">
        <span>
          {min.toLocaleString("en-US")} {unitLabel}
          {isSalary ? ` ${period === "monthly" ? "/ mo" : "/ yr"}` : ""}
        </span>
        <span>
          {max.toLocaleString("en-US")} {unitLabel}
          {isSalary ? ` ${period === "monthly" ? "/ mo" : "/ yr"}` : ""}
        </span>
      </div>
    </div>
  );
}

export function PublicApplicationForm({
  tenantSlug,
  tenantName,
  jobId,
  jobTitle,
  jobTeam = "",
  jobLocation = "",
  jobSalaryRange = "",
  settings,
  variant = "standalone",
}: PublicApplicationFormProps) {
  const effectiveSettings = useMemo(
    () => mergeJobSettings(settings),
    [settings],
  );
  const screeningQuestions = useMemo(
    () =>
      resolveScreeningQuestions(effectiveSettings, {
        location: jobLocation,
        salaryRange: jobSalaryRange,
      }).filter((question) => question.type !== "video"),
    [effectiveSettings, jobLocation, jobSalaryRange],
  );

  const fieldMode = (key: string): FieldMode =>
    getFieldMode(effectiveSettings, key);

  const resumeMode = fieldMode("resume");
  const phoneMode = fieldMode("phone");
  const coverLetterMode = fieldMode("coverLetter");
  const additionalMode = fieldMode("additionalFiles");

  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState<string>(
    PHONE_COUNTRIES[0].code,
  );
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFiles, setResumeFiles] = useState<File[]>([]);
  const [additionalFiles, setAdditionalFiles] = useState<File[]>([]);
  const [educationOther, setEducationOther] = useState("");
  const [salaryCurrency, setSalaryCurrency] = useState("USD");
  const [salaryPeriod, setSalaryPeriod] = useState<"monthly" | "yearly">("yearly");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [responseMessage, setResponseMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const initial: Record<string, unknown> = {};
    for (const question of screeningQuestions) {
      if (question.type === "range") {
        initial[question.id] = question.min ?? 0;
      } else if (question.type === "multi_choice") {
        initial[question.id] = [];
      }
    }
    setAnswers(initial);

    const salaryQuestion = screeningQuestions.find(
      (question) => question.id === "expected_salary",
    );
    if (salaryQuestion?.unit) {
      setSalaryCurrency(salaryQuestion.unit);
    }
    setEducationOther("");
  }, [screeningQuestions]);

  const metaLine = [jobTeam, jobLocation].filter(Boolean).join(" · ").toUpperCase();

  const setAnswer = (id: string, value: unknown) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const toggleMulti = (id: string, option: string) => {
    const current = Array.isArray(answers[id]) ? (answers[id] as string[]) : [];
    const next = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];
    setAnswer(id, next);
  };

  const handleApply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setResponseMessage("");
    setIsSuccess(false);

    for (const question of screeningQuestions) {
      if (!question.required) continue;
      const value = answers[question.id];
      if (question.type === "multi_choice") {
        if (!Array.isArray(value) || value.length === 0) {
          setResponseMessage(`Please select at least one option for: ${question.label}`);
          setIsSubmitting(false);
          return;
        }
      } else if (
        value === undefined ||
        value === null ||
        (typeof value === "string" && !value.trim())
      ) {
        setResponseMessage(`Please answer: ${question.label}`);
        setIsSubmitting(false);
        return;
      }
    }

    if (answers.education === "Other" && !educationOther.trim()) {
      setResponseMessage("Please enter your education level.");
      setIsSubmitting(false);
      return;
    }

    if (
      answers.expected_salary === undefined ||
      answers.expected_salary === null ||
      Number(answers.expected_salary) < 0
    ) {
      setResponseMessage("Please enter your expected salary.");
      setIsSubmitting(false);
      return;
    }

    if (isFieldRequired(resumeMode) && resumeFiles.length === 0) {
      setResponseMessage("Please upload your CV.");
      setIsSubmitting(false);
      return;
    }

    try {
      let resumeUrl = "";
      if (resumeFiles[0]) {
        setResponseMessage("Uploading resume...");
        const uploaded = await uploadFileToR2(resumeFiles[0], {
          folder: "resumes",
        });
        resumeUrl = uploaded.publicUrl;
      }

      const resolvedEducation =
        answers.education === "Other"
          ? educationOther.trim()
          : String(answers.education ?? "");

      const payloadAnswers: Record<string, unknown> = {
        ...answers,
        education: resolvedEducation,
        education_selection: answers.education,
        education_other:
          answers.education === "Other" ? educationOther.trim() : "",
        salary_currency: salaryCurrency,
        salary_period: salaryPeriod,
      };

      const formData = new FormData();
      formData.set("tenantSlug", tenantSlug);
      formData.set("jobId", jobId);
      formData.set("firstName", firstName);
      formData.set("lastName", lastName);
      formData.set("name", `${firstName} ${lastName}`.trim());
      formData.set("email", email);
      formData.set("phone", phone);
      formData.set("phoneCountryCode", phoneCountryCode);
      formData.set("coverLetter", coverLetter);
      formData.set("salaryCurrency", salaryCurrency);
      formData.set("salaryPeriod", salaryPeriod);
      formData.set("screeningAnswers", JSON.stringify(payloadAnswers));

      const preferred = answers.preferred_locations;
      if (Array.isArray(preferred)) {
        formData.set("preferredLocations", JSON.stringify(preferred));
      }

      if (resumeUrl) formData.set("resumeUrl", resumeUrl);
      for (const file of additionalFiles) {
        formData.append("additionalFiles", file);
      }

      setResponseMessage("Submitting application...");
      const response = await fetch("/api/jobs/apply", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as { message: string };
      setResponseMessage(data.message);
      setIsSuccess(response.ok);

      if (response.ok) {
        setFirstName("");
        setLastName("");
        setEmail("");
        setPhone("");
        setCoverLetter("");
        setResumeFiles([]);
        setAdditionalFiles([]);
        setEducationOther("");
        const reset: Record<string, unknown> = {};
        for (const question of screeningQuestions) {
          if (question.type === "range") reset[question.id] = question.min ?? 0;
          else if (question.type === "multi_choice") reset[question.id] = [];
        }
        setAnswers(reset);
      }
    } catch (error) {
      console.error("Application submit error:", error);
      setResponseMessage(
        error instanceof Error
          ? error.message
          : "Failed to upload resume. Please try again.",
      );
      setIsSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border-0 bg-white px-4 py-3 text-sm text-neutral-900 outline-none ring-0 placeholder:text-neutral-400 focus:ring-2 focus:ring-white/40";

  return (
    <form
      onSubmit={handleApply}
      className={`mx-auto w-full max-w-xl space-y-8 ${
        variant === "standalone" ? "bg-black px-4 py-10 text-white sm:px-6" : "text-white"
      }`}
    >
      <header className="space-y-4 text-center">
        {metaLine ? (
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/55">
            {metaLine}
          </p>
        ) : null}
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {jobTitle}
        </h1>
        <InfoBanner>
          Complete every section carefully. Your answers help our hiring team
          evaluate your application in our ATS.
        </InfoBanner>
      </header>

      <section className="space-y-6">
        {screeningQuestions.map((question) => {
          if (question.type === "yes_no") {
            const value = String(answers[question.id] ?? "");
            return (
              <div key={question.id} className="space-y-3">
                <p className="text-sm font-medium text-white">
                  {question.label}
                  {question.required ? <RequiredMark /> : null}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {["Yes", "No"].map((option) => (
                    <ChoiceCard
                      key={option}
                      selected={value === option}
                      onClick={() => setAnswer(question.id, option)}
                    >
                      {option}
                    </ChoiceCard>
                  ))}
                </div>
              </div>
            );
          }

          if (question.type === "single_choice") {
            const value = String(answers[question.id] ?? "");
            const options = question.options ?? [];
            const isEducation = question.id === "education";
            return (
              <div key={question.id} className="space-y-3">
                <p className="text-sm font-medium text-white">
                  {question.label}
                  {question.required ? <RequiredMark /> : null}
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {options.map((option) => (
                    <ChoiceCard
                      key={option}
                      selected={value === option}
                      onClick={() => {
                        setAnswer(question.id, option);
                        if (option !== "Other") setEducationOther("");
                      }}
                    >
                      {option}
                    </ChoiceCard>
                  ))}
                </div>
                {isEducation && value === "Other" ? (
                  <input
                    type="text"
                    value={educationOther}
                    onChange={(event) => setEducationOther(event.target.value)}
                    placeholder="Enter your highest education level"
                    className={inputClass}
                    required
                  />
                ) : null}
              </div>
            );
          }

          if (question.type === "multi_choice") {
            const selected = Array.isArray(answers[question.id])
              ? (answers[question.id] as string[])
              : [];
            return (
              <div key={question.id} className="space-y-3">
                <p className="text-sm font-medium text-white">
                  {question.label}
                  {question.required ? <RequiredMark /> : null}
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(question.options ?? []).map((option) => (
                    <CheckboxCard
                      key={option}
                      selected={selected.includes(option)}
                      onClick={() => toggleMulti(question.id, option)}
                    >
                      {option}
                    </CheckboxCard>
                  ))}
                </div>
              </div>
            );
          }

          if (question.type === "range") {
            const isSalary = question.id === "expected_salary";
            return (
              <RangeQuestion
                key={question.id}
                question={question}
                value={Number(answers[question.id] ?? question.min ?? 0)}
                onChange={(value) => setAnswer(question.id, value)}
                currency={isSalary ? salaryCurrency : undefined}
                onCurrencyChange={
                  isSalary
                    ? (next) => {
                        setSalaryCurrency(next);
                        const current = Number(answers[question.id] ?? 0);
                        const nextMax = salaryMaxForCurrency(next);
                        if (current > nextMax) setAnswer(question.id, nextMax);
                      }
                    : undefined
                }
                currencies={isSalary ? SALARY_CURRENCIES : undefined}
                period={isSalary ? salaryPeriod : undefined}
                onPeriodChange={isSalary ? setSalaryPeriod : undefined}
              />
            );
          }

          return (
            <div key={question.id} className="space-y-2">
              <label className="text-sm font-medium text-white">
                {question.label}
                {question.required ? <RequiredMark /> : null}
              </label>
              <input
                className={inputClass}
                value={String(answers[question.id] ?? "")}
                onChange={(event) => setAnswer(question.id, event.target.value)}
              />
            </div>
          );
        })}
      </section>

      <section className="space-y-5">
        <h2 className="text-xl font-semibold text-white">Personal information</h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-white">
              First name
              <RequiredMark />
            </label>
            <input
              required
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              className={inputClass}
              autoComplete="given-name"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-white">
              Last name
              <RequiredMark />
            </label>
            <input
              required
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              className={inputClass}
              autoComplete="family-name"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-white">
              Email
              <RequiredMark />
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
              autoComplete="email"
            />
          </div>
          {isFieldVisible(phoneMode) ? (
            <div className="space-y-2">
              <label className="text-sm font-medium text-white">
                Phone
                {isFieldRequired(phoneMode) ? <RequiredMark /> : null}
              </label>
              <div className="flex overflow-hidden rounded-xl bg-white">
                <select
                  value={phoneCountryCode}
                  onChange={(event) => setPhoneCountryCode(event.target.value)}
                  className="border-r border-neutral-200 bg-white px-2 text-sm text-neutral-800 outline-none"
                  aria-label="Country code"
                >
                  {PHONE_COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.flag} {country.code}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  required={isFieldRequired(phoneMode)}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="w-full border-0 bg-transparent px-3 py-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
                  autoComplete="tel-national"
                />
              </div>
            </div>
          ) : null}
        </div>

        {isFieldVisible(resumeMode) ? (
          <FileDropzone
            id="resume-upload"
            label="Upload CV"
            accept=".pdf,.doc,.docx"
            files={resumeFiles}
            onChange={setResumeFiles}
            required={isFieldRequired(resumeMode)}
          />
        ) : null}

        {isFieldVisible(additionalMode) ? (
          <FileDropzone
            id="additional-upload"
            label="Additional files"
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip"
            multiple
            files={additionalFiles}
            onChange={setAdditionalFiles}
            required={isFieldRequired(additionalMode)}
          />
        ) : null}

        {isFieldVisible(coverLetterMode) ? (
          <div className="space-y-2">
            <label className="text-sm font-medium text-white">
              Cover letter
              {isFieldRequired(coverLetterMode) ? <RequiredMark /> : null}
            </label>
            <textarea
              value={coverLetter}
              onChange={(event) => setCoverLetter(event.target.value)}
              required={isFieldRequired(coverLetterMode)}
              rows={6}
              className={`${inputClass} min-h-[140px] resize-y`}
            />
          </div>
        ) : null}
      </section>

      <InfoBanner>
        By submitting, you confirm the information is accurate and that{" "}
        {tenantName} may process your application data in our recruiting system.
      </InfoBanner>

      <div className="space-y-4 pb-4 text-center">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-w-[220px] items-center justify-center rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Submitting…" : "Submit application"}
        </button>

        <p className="text-xs leading-5 text-white/55">
          By submitting this application, I agree that I have read the{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-white">
            Privacy Policy
          </Link>{" "}
          and confirm that {tenantName} can store my personal details to process
          my job application.
        </p>

        {responseMessage ? (
          <p
            className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
              isSuccess
                ? "bg-emerald-500/15 text-emerald-200"
                : "bg-red-500/15 text-red-200"
            }`}
          >
            {responseMessage}
          </p>
        ) : null}
      </div>
    </form>
  );
}
