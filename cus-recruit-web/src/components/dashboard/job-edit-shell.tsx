"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_APPLICATION_FIELDS,
  DEFAULT_JOB_SETTINGS,
  JOB_EDIT_STEPS,
  buildDefaultScreeningQuestions,
  type FieldMode,
  type JobEditStep,
  type JobSettings,
} from "@/lib/job-settings";
import { PIPELINE_STAGES } from "@/lib/stages";
import { formatShortDate } from "@/lib/time";
import type { JobFormData, JobWithCounts } from "@/lib/types";
import { btnPrimary, btnSecondary, inputClass } from "@/lib/ui";

const labelClass = "text-sm font-medium text-foreground/80";

const emptyForm: JobFormData = {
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

const emptyStageCounts = Object.fromEntries(
  PIPELINE_STAGES.map((stage) => [stage.key, 0]),
) as JobWithCounts["stageCounts"];

type JobDetail = JobWithCounts & { updatedAt?: Date };

interface JobEditShellProps {
  jobId?: string;
  mode?: "create" | "edit";
  initialStep?: JobEditStep;
}

function StepIcon({ icon }: { icon: string }) {
  const paths: Record<string, React.ReactNode> = {
    briefcase: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    ),
    clipboard: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    ),
    chat: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    ),
    layers: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    ),
    star: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    ),
    users: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    ),
  };

  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      {paths[icon]}
    </svg>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border bg-surface/40 px-4 py-3">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-primary" : "bg-border"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-surface shadow transition ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
    </label>
  );
}

function FieldModePicker({
  value,
  onChange,
}: {
  value: FieldMode;
  onChange: (mode: FieldMode) => void;
}) {
  const modes: FieldMode[] = ["off", "optional", "mandatory"];

  return (
    <div className="flex rounded-lg border border-border bg-muted p-0.5">
      {modes.map((mode) => (
        <button
          key={mode}
          type="button"
          onClick={() => onChange(mode)}
          className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition ${
            value === mode
              ? "bg-surface text-foreground shadow-sm"
              : "text-foreground/45 hover:text-foreground"
          }`}
        >
          {mode}
        </button>
      ))}
    </div>
  );
}

export function JobEditShell({
  jobId,
  mode = "edit",
  initialStep = "posting",
}: JobEditShellProps) {
  const router = useRouter();
  const isCreate = mode === "create" || !jobId;

  const [job, setJob] = useState<JobDetail | null>(null);
  const [step, setStep] = useState<JobEditStep>(initialStep);
  const [isLoading, setIsLoading] = useState(!isCreate);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [colleagueInput, setColleagueInput] = useState("");
  const [skillInput, setSkillInput] = useState("");

  const [form, setForm] = useState<JobFormData>(emptyForm);
  const [settings, setSettings] = useState<JobSettings | null>(
    isCreate ? structuredClone(DEFAULT_JOB_SETTINGS) : null,
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(""), 3500);
  }, []);

  const loadJob = useCallback(async () => {
    if (!jobId) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/jobs/${jobId}`);
      const data = (await response.json()) as {
        job?: JobDetail;
        message?: string;
      };

      if (!response.ok || !data.job) {
        throw new Error(data.message ?? "Failed to load job.");
      }

      setJob(data.job);
      setForm({
        title: data.job.title,
        team: data.job.team,
        description: data.job.description,
        location: data.job.location,
        workType: data.job.workType,
        employmentType: data.job.employmentType,
        salaryRange: data.job.salaryRange,
        recruiter: data.job.recruiter,
        requirementTags: data.job.requirementTags,
        status: data.job.status,
      });
      setSettings(data.job.settings);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Failed to load job.");
    } finally {
      setIsLoading(false);
    }
  }, [jobId, showToast]);

  useEffect(() => {
    if (!isCreate) void loadJob();
  }, [isCreate, loadJob]);

  const updateForm = <K extends keyof JobFormData>(
    key: K,
    value: JobFormData[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const updateSettings = (patch: {
    application?: Partial<JobSettings["application"]>;
    candidateInteraction?: Partial<JobSettings["candidateInteraction"]>;
    evaluation?: Partial<JobSettings["evaluation"]>;
    hiringTeam?: Partial<JobSettings["hiringTeam"]>;
  }) => {
    setSettings((prev) =>
      prev
        ? {
            ...prev,
            application: { ...prev.application, ...patch.application },
            candidateInteraction: {
              ...prev.candidateInteraction,
              ...patch.candidateInteraction,
            },
            evaluation: { ...prev.evaluation, ...patch.evaluation },
            hiringTeam: { ...prev.hiringTeam, ...patch.hiringTeam },
          }
        : prev,
    );
  };

  const currentStepIndex = JOB_EDIT_STEPS.findIndex((s) => s.key === step);
  const nextStep = JOB_EDIT_STEPS[currentStepIndex + 1];
  const prevStep = JOB_EDIT_STEPS[currentStepIndex - 1];

  const stageCounts = job?.stageCounts ?? emptyStageCounts;

  const totalCandidates = useMemo(
    () => Object.values(stageCounts).reduce((a, b) => a + b, 0),
    [stageCounts],
  );

  const saveJob = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!settings) return;

    if (!form.title.trim() || !form.description.trim()) {
      showToast("Title and description are required.");
      setStep("posting");
      return;
    }

    setIsSaving(true);
    try {
      if (isCreate) {
        const response = await fetch("/api/jobs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, settings }),
        });

        const data = (await response.json()) as {
          job?: JobDetail;
          message?: string;
        };

        if (!response.ok || !data.job) {
          throw new Error(data.message ?? "Failed to create job.");
        }

        showToast(`"${data.job.title}" created.`);
        router.push(`/dashboard/jobs/${data.job.id}/edit`);
        return;
      }

      const response = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, settings }),
      });

      const data = (await response.json()) as {
        job?: JobDetail;
        message?: string;
      };

      if (!response.ok || !data.job) {
        throw new Error(data.message ?? "Failed to save job.");
      }

      setJob(data.job);
      setSettings(data.job.settings);
      showToast("Changes saved.");
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : isCreate
            ? "Failed to create job."
            : "Failed to save job.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const togglePin = async () => {
    if (!job || !jobId) return;
    try {
      const response = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !job.pinned }),
      });
      const data = (await response.json()) as { job?: JobDetail; message?: string };
      if (!response.ok || !data.job) {
        throw new Error(data.message ?? "Failed to update pin.");
      }
      setJob(data.job);
      showToast(data.job.pinned ? "Job pinned to top." : "Job unpinned.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Failed to update pin.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-foreground/50">Loading job...</p>
      </div>
    );
  }

  if (!isCreate && (!job || !settings)) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-sm text-foreground/50">Job not found.</p>
        <Link href="/dashboard" className={btnPrimary}>
          Back to jobs
        </Link>
      </div>
    );
  }

  if (!settings) return null;

  const displayTitle = form.title.trim() || (isCreate ? "New job" : job?.title ?? "Job");
  const displaySubtitle = isCreate
    ? "Configure the role, application form, and hiring workflow"
    : `${job?.team || form.team || "Untitled team"} · ${totalCandidates} in pipeline`;

  return (
    <div className="animate-fade-up pb-28">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/dashboard"
            className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-foreground/50 transition hover:text-primary"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to jobs
          </Link>
          <p className="page-eyebrow">{isCreate ? "Create role" : "Edit role"}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            {displayTitle}
          </h1>
          <p className="mt-1 text-sm text-foreground/50">{displaySubtitle}</p>
        </div>
        {!isCreate && jobId ? (
          <Link
            href={`/dashboard/jobs/${jobId}/analytics`}
            className={`${btnSecondary} px-4 py-2`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            View analytics
          </Link>
        ) : (
          <div className="rounded-xl border border-border bg-surface px-4 py-2.5 text-xs text-foreground/50">
            Draft · not published yet
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="surface-card h-fit rounded-xl border border-border p-3 lg:sticky lg:top-20">
          <ul className="space-y-1">
            {JOB_EDIT_STEPS.map((item, index) => {
              const isActive = step === item.key;
              const isComplete = index < currentStepIndex;

              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => setStep(item.key)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      isActive
                        ? "bg-secondary font-semibold text-primary"
                        : "text-foreground/60 hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-content-center rounded-lg ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : isComplete
                            ? "bg-success/15 text-success"
                            : "bg-muted text-foreground/40"
                      }`}
                    >
                      {isComplete ? (
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <StepIcon icon={item.icon} />
                      )}
                    </span>
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <form onSubmit={saveJob} className="surface-card rounded-xl border border-border">
          <div className="border-b border-border px-6 py-5">
            <h2 className="text-lg font-semibold text-foreground">
              {JOB_EDIT_STEPS.find((s) => s.key === step)?.label}
            </h2>
            {isCreate && step === "posting" && (
              <p className="mt-1 text-sm text-foreground/50">
                Start with the essentials. You can refine application and evaluation settings in the next steps.
              </p>
            )}
          </div>

          <div className="space-y-6 px-6 py-6">
            {step === "posting" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="title" className={labelClass}>
                    Job title <span className="text-primary">*</span>
                  </label>
                  <input
                    id="title"
                    required
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                    placeholder="Senior Frontend Engineer"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="team" className={labelClass}>
                    Department <span className="text-primary">*</span>
                  </label>
                  <input
                    id="team"
                    required
                    value={form.team}
                    onChange={(e) => updateForm("team", e.target.value)}
                    placeholder="Engineering"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="location" className={labelClass}>
                    Location <span className="text-primary">*</span>
                  </label>
                  <input
                    id="location"
                    required
                    value={form.location}
                    onChange={(e) => updateForm("location", e.target.value)}
                    placeholder="Bengaluru, India"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="description" className={labelClass}>
                    Description <span className="text-primary">*</span>
                  </label>
                  <textarea
                    id="description"
                    required
                    rows={6}
                    value={form.description}
                    onChange={(e) => updateForm("description", e.target.value)}
                    placeholder="Describe responsibilities, requirements, and team context..."
                    className={`${inputClass} resize-y`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="workType" className={labelClass}>Work type</label>
                  <select
                    id="workType"
                    value={form.workType}
                    onChange={(e) =>
                      updateForm("workType", e.target.value as JobFormData["workType"])
                    }
                    className={inputClass}
                  >
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="employmentType" className={labelClass}>Employment</label>
                  <select
                    id="employmentType"
                    value={form.employmentType}
                    onChange={(e) =>
                      updateForm(
                        "employmentType",
                        e.target.value as JobFormData["employmentType"],
                      )
                    }
                    className={inputClass}
                  >
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="contract">Contract</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="salaryRange" className={labelClass}>Salary range</label>
                  <input
                    id="salaryRange"
                    value={form.salaryRange}
                    onChange={(e) => updateForm("salaryRange", e.target.value)}
                    className={inputClass}
                    placeholder="25 – 35 LPA"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="status" className={labelClass}>Status</label>
                  <select
                    id="status"
                    value={form.status}
                    onChange={(e) =>
                      updateForm("status", e.target.value as JobFormData["status"])
                    }
                    className={inputClass}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="tags" className={labelClass}>Requirement tags</label>
                  <div className="flex gap-2">
                    <input
                      id="tags"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const next = tagInput.trim();
                          if (next && !form.requirementTags.includes(next)) {
                            updateForm("requirementTags", [...form.requirementTags, next]);
                            setTagInput("");
                          }
                        }
                      }}
                      className={inputClass}
                      placeholder="Add a skill or requirement"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = tagInput.trim();
                        if (next && !form.requirementTags.includes(next)) {
                          updateForm("requirementTags", [...form.requirementTags, next]);
                          setTagInput("");
                        }
                      }}
                      className={btnSecondary}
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
                          onClick={() =>
                            updateForm(
                              "requirementTags",
                              form.requirementTags.filter((t) => t !== tag),
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-primary"
                        >
                          {tag} <span aria-hidden>×</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === "application" && (
              <>
                <p className="text-sm text-foreground/55">
                  Configure which fields candidates must complete when applying.
                </p>
                <div className="space-y-2">
                  {(settings.application.fields.length
                    ? settings.application.fields
                    : DEFAULT_APPLICATION_FIELDS
                  ).map((field, index) => (
                    <div
                      key={field.key}
                      className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface/40 px-4 py-3"
                    >
                      <span className="text-sm font-medium text-foreground">{field.label}</span>
                      <FieldModePicker
                        value={field.mode}
                        onChange={(modeValue) => {
                          const fields = [...settings.application.fields];
                          fields[index] = { ...field, mode: modeValue };
                          updateSettings({ application: { fields } });
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-border bg-surface/40 p-4">
                  <p className="text-sm font-medium text-foreground">
                    Screening questions
                  </p>
                  <p className="mt-1 text-xs leading-5 text-foreground/50">
                    Candidates automatically see work authorization, education,
                    years of experience, expected salary, and location preference
                    questions. Answers are stored on each application for ATS review.
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs text-foreground/60">
                    {(
                      settings.application.screeningQuestions.length
                        ? settings.application.screeningQuestions
                        : buildDefaultScreeningQuestions({
                            location: form.location,
                            salaryRange: form.salaryRange,
                          })
                    ).map((question) => (
                      <li key={question.id} className="flex gap-2">
                        <span className="text-primary">•</span>
                        <span>
                          {question.label}
                          {question.required ? " (required)" : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-3">
                  <Toggle
                    label="Allow candidates to edit profile after applying"
                    checked={settings.application.allowProfileEdit}
                    onChange={(v) => updateSettings({ application: { allowProfileEdit: v } })}
                  />
                  <Toggle
                    label="Send auto-reply on application"
                    checked={settings.application.autoReplyEnabled}
                    onChange={(v) => updateSettings({ application: { autoReplyEnabled: v } })}
                  />
                  <Toggle
                    label="Send rejection message"
                    checked={settings.application.rejectMessageEnabled}
                    onChange={(v) =>
                      updateSettings({ application: { rejectMessageEnabled: v } })
                    }
                  />
                </div>
              </>
            )}

            {step === "interaction" && (
              <>
                <div className="space-y-3">
                  <Toggle
                    label="Enable candidate interaction"
                    checked={settings.candidateInteraction.enabled}
                    onChange={(v) =>
                      updateSettings({ candidateInteraction: { enabled: v } })
                    }
                  />
                  <Toggle
                    label="Customize interaction"
                    checked={settings.candidateInteraction.customize}
                    onChange={(v) =>
                      updateSettings({ candidateInteraction: { customize: v } })
                    }
                  />
                </div>
                {settings.candidateInteraction.enabled && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label htmlFor="greeting" className={labelClass}>Greeting message</label>
                      <textarea
                        id="greeting"
                        rows={3}
                        value={settings.candidateInteraction.greetingMessage}
                        onChange={(e) =>
                          updateSettings({
                            candidateInteraction: { greetingMessage: e.target.value },
                          })
                        }
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="contact" className={labelClass}>Contact person</label>
                      <input
                        id="contact"
                        value={
                          settings.candidateInteraction.contactPerson || form.recruiter
                        }
                        onChange={(e) =>
                          updateSettings({
                            candidateInteraction: { contactPerson: e.target.value },
                          })
                        }
                        className={inputClass}
                        placeholder="Primary contact for candidates"
                      />
                    </div>
                    <div className="rounded-xl border border-border bg-muted/50 p-4">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-foreground/40">
                        Preview
                      </p>
                      <div className="inline-flex max-w-sm items-start gap-3 rounded-2xl rounded-bl-sm border border-border bg-surface px-4 py-3 shadow-sm">
                        <span className="grid h-8 w-8 shrink-0 place-content-center rounded-full bg-secondary text-xs font-bold text-primary">
                          {(
                            settings.candidateInteraction.contactPerson ||
                            form.recruiter ||
                            "R"
                          ).charAt(0)}
                        </span>
                        <p className="text-sm text-foreground/80">
                          {settings.candidateInteraction.greetingMessage}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {step === "stages" && (
              <>
                <p className="text-sm text-foreground/55">
                  {isCreate
                    ? "This pipeline will be ready as soon as candidates apply."
                    : "Your recruitment pipeline for this role. Candidate counts reflect live applications."}
                </p>
                <div className="space-y-3">
                  {PIPELINE_STAGES.map((stage, index) => (
                    <div
                      key={stage.key}
                      className="flex items-center gap-4 rounded-xl border border-border bg-surface/40 px-5 py-4"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-content-center rounded-lg bg-muted text-xs font-bold text-foreground/50">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-foreground">{stage.label}</p>
                        <p className="text-xs text-foreground/45">
                          {stageCounts[stage.key]} candidate
                          {stageCounts[stage.key] !== 1 ? "s" : ""}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${stage.color}`}
                      >
                        {stageCounts[stage.key]}
                      </span>
                    </div>
                  ))}
                </div>
                {!isCreate && (
                  <Link
                    href="/dashboard/applications"
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                  >
                    Manage candidates in pipeline
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                )}
              </>
            )}

            {step === "evaluation" && (
              <>
                <p className="text-sm text-foreground/55">
                  Add skills and traits to evaluate candidates. Assign weight to prioritize what matters most.
                </p>
                <div className="flex gap-2">
                  <input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const name = skillInput.trim();
                        if (
                          name &&
                          !settings.evaluation.skills.some((s) => s.name === name)
                        ) {
                          updateSettings({
                            evaluation: {
                              skills: [
                                ...settings.evaluation.skills,
                                { name, weight: "medium" },
                              ],
                            },
                          });
                          setSkillInput("");
                        }
                      }
                    }}
                    placeholder="e.g. Leadership, React, Communication"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const name = skillInput.trim();
                      if (
                        name &&
                        !settings.evaluation.skills.some((s) => s.name === name)
                      ) {
                        updateSettings({
                          evaluation: {
                            skills: [
                              ...settings.evaluation.skills,
                              { name, weight: "medium" },
                            ],
                          },
                        });
                        setSkillInput("");
                      }
                    }}
                    className={btnSecondary}
                  >
                    Add
                  </button>
                </div>
                {settings.evaluation.skills.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border py-8 text-center text-sm text-foreground/45">
                    No evaluation criteria yet. Add skills above or use requirement tags from the posting.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {settings.evaluation.skills.map((skill, index) => (
                      <div
                        key={skill.name}
                        className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface/40 px-4 py-3"
                      >
                        <span className="min-w-[120px] flex-1 text-sm font-medium text-foreground">
                          {skill.name}
                        </span>
                        <div className="flex gap-1">
                          {(["low", "medium", "high"] as const).map((weight) => (
                            <button
                              key={weight}
                              type="button"
                              onClick={() => {
                                const skills = [...settings.evaluation.skills];
                                skills[index] = { ...skill, weight };
                                updateSettings({ evaluation: { skills } });
                              }}
                              className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition ${
                                skill.weight === weight
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-foreground/50 hover:text-foreground"
                              }`}
                            >
                              {weight}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateSettings({
                              evaluation: {
                                skills: settings.evaluation.skills.filter(
                                  (s) => s.name !== skill.name,
                                ),
                              },
                            })
                          }
                          className="text-foreground/35 hover:text-foreground"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {form.requirementTags.length > 0 &&
                  settings.evaluation.skills.length === 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateSettings({
                          evaluation: {
                            skills: form.requirementTags.map((name) => ({
                              name,
                              weight: "medium" as const,
                            })),
                          },
                        })
                      }
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      Import from requirement tags ({form.requirementTags.length})
                    </button>
                  )}
              </>
            )}

            {step === "team" && (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="recruiter" className={labelClass}>Primary recruiter</label>
                  <input
                    id="recruiter"
                    value={form.recruiter}
                    onChange={(e) => updateForm("recruiter", e.target.value)}
                    className={inputClass}
                    placeholder="Assigned recruiter"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="colleagues" className={labelClass}>
                    Additional team members
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="colleagues"
                      value={colleagueInput}
                      onChange={(e) => setColleagueInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const name = colleagueInput.trim();
                          if (
                            name &&
                            !settings.hiringTeam.colleagues.includes(name)
                          ) {
                            updateSettings({
                              hiringTeam: {
                                colleagues: [...settings.hiringTeam.colleagues, name],
                              },
                            });
                            setColleagueInput("");
                          }
                        }
                      }}
                      placeholder="Search or add team member"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const name = colleagueInput.trim();
                        if (
                          name &&
                          !settings.hiringTeam.colleagues.includes(name)
                        ) {
                          updateSettings({
                            hiringTeam: {
                              colleagues: [...settings.hiringTeam.colleagues, name],
                            },
                          });
                          setColleagueInput("");
                        }
                      }}
                      className={btnSecondary}
                    >
                      Add
                    </button>
                  </div>
                  {settings.hiringTeam.colleagues.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {settings.hiringTeam.colleagues.map((name) => (
                        <span
                          key={name}
                          className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-sm text-foreground"
                        >
                          <span className="grid h-6 w-6 place-content-center rounded-full bg-secondary text-[10px] font-bold text-primary">
                            {name.charAt(0)}
                          </span>
                          {name}
                          <button
                            type="button"
                            onClick={() =>
                              updateSettings({
                                hiringTeam: {
                                  colleagues: settings.hiringTeam.colleagues.filter(
                                    (c) => c !== name,
                                  ),
                                },
                              })
                            }
                            className="text-foreground/35 hover:text-foreground"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/30 px-6 py-4">
            {prevStep ? (
              <button
                type="button"
                onClick={() => setStep(prevStep.key)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-foreground/60 transition hover:text-foreground"
              >
                ← {prevStep.label}
              </button>
            ) : (
              <span />
            )}
            {nextStep ? (
              <button
                type="button"
                onClick={() => setStep(nextStep.key)}
                className={btnPrimary}
              >
                Next: {nextStep.label} →
              </button>
            ) : (
              <button type="submit" disabled={isSaving} className={btnPrimary}>
                {isSaving
                  ? isCreate
                    ? "Creating..."
                    : "Saving..."
                  : isCreate
                    ? "Create job"
                    : "Save & finish"}
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="fixed bottom-6 left-1/2 z-40 flex w-[min(720px,calc(100%-2rem))] -translate-x-1/2 items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-5 py-3 shadow-[0_12px_40px_-12px_rgba(var(--shadow-color),0.28)]">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                form.status === "published" ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-foreground">
              {form.status}
            </span>
          </div>
          <p className="truncate text-xs text-foreground/45">
            {isCreate
              ? "Complete the steps, then create the role"
              : `Updated ${
                  job?.updatedAt
                    ? formatShortDate(job.updatedAt)
                    : job
                      ? formatShortDate(job.createdAt)
                      : "—"
                }`}
          </p>
        </div>

        <div className="flex items-center gap-1">
          {!isCreate && job && jobId && (
            <>
              <button
                type="button"
                onClick={() => void togglePin()}
                title={job.pinned ? "Unpin" : "Pin to top"}
                className={`grid h-9 w-9 place-content-center rounded-lg transition ${
                  job.pinned
                    ? "bg-secondary text-primary"
                    : "text-foreground/45 hover:bg-muted hover:text-foreground"
                }`}
              >
                <svg
                  className="h-4 w-4"
                  fill={job.pinned ? "currentColor" : "none"}
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => router.push(`/dashboard/jobs/${jobId}/analytics`)}
                title="Analytics"
                className="grid h-9 w-9 place-content-center rounded-lg text-foreground/45 transition hover:bg-muted hover:text-foreground"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => void saveJob()}
          disabled={isSaving}
          className={`${btnPrimary} shrink-0`}
        >
          {isSaving
            ? isCreate
              ? "Creating..."
              : "Saving..."
            : isCreate
              ? "Create job"
              : "Save"}
        </button>
      </div>

      {toast && (
        <div className="animate-fade-up fixed bottom-24 right-6 z-50 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground shadow-[0_8px_30px_-8px_rgba(var(--shadow-color),0.2)]">
          {toast}
        </div>
      )}
    </div>
  );
}
