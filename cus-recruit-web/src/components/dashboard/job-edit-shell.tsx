"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_APPLICATION_FIELDS,
  DEFAULT_JOB_SETTINGS,
  buildDefaultScreeningQuestions,
  type FieldMode,
  type JobEditStep,
  type JobSettings,
} from "@/lib/job-settings";
import { PIPELINE_STAGES } from "@/lib/stages";
import type { JobFormData, JobWithCounts } from "@/lib/types";

/* ── Shared styles ─────────────────────────────────────────────── */

const CARD = "rounded-2xl border border-transparent bg-surface dark:border-border";
const LABEL = "mb-1.5 block text-[12px] font-semibold text-foreground";
const FIELD =
  "h-[42px] w-full rounded-lg border border-border bg-surface px-3.5 text-[13px] text-foreground outline-none transition placeholder:text-foreground/35 focus:border-[#9365FF] focus:ring-[3px] focus:ring-[#9365FF]/15 disabled:opacity-60";
const SELECT = `${FIELD} appearance-none pr-9`;
const BTN_PRIMARY =
  "inline-flex h-[38px] items-center justify-center gap-2 rounded-lg bg-[#9365FF] px-5 text-[13px] font-medium text-white transition hover:bg-[#7f4dff] disabled:opacity-60";
const BTN_GHOST =
  "inline-flex h-[38px] items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 text-[13px] font-medium text-foreground transition hover:bg-muted disabled:opacity-60";
const LAVENDER = "bg-[#EEEAFD] text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]";
const TINT = "bg-[#F8F7FD] dark:bg-white/[0.03]";
const REQ = <span className="text-[#E5484D]">*</span>;

/** Steps shown in the wizard (pipeline stages are fixed, so that step is hidden). */
const WIZARD_STEPS: { key: JobEditStep; label: string; icon: string }[] = [
  { key: "posting", label: "Job Details", icon: "briefcase" },
  { key: "application", label: "Application Form", icon: "file" },
  { key: "interaction", label: "Candidate Interaction", icon: "chat" },
  { key: "evaluation", label: "Evaluation", icon: "star" },
  { key: "team", label: "Hiring Team", icon: "user" },
];

const SUGGESTED_CRITERIA = [
  "Leadership",
  "React",
  "Communication",
  "Problem Solving",
  "Teamwork",
  "Adaptability",
  "System Design",
  "JavaScript",
  "Python",
];

const GREETING_MAX = 200;

type CompanyMember = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
};

function memberInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function roleBadgeLabel(role: string) {
  return role === "tenant_admin" ? "Admin" : "Employee";
}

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

/* ── Icons ─────────────────────────────────────────────────────── */

const ICON_PATHS: Record<string, string | string[]> = {
  briefcase:
    "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  file: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  chat: "M8 10h.01M12 10h.01M16 10h.01M21 16a2 2 0 01-2 2H7l-4 4V6a2 2 0 012-2h14a2 2 0 012 2v10z",
  star: "M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z",
  user: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  mail: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  phone:
    "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
  doc: "M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z",
  clip: "M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13",
  help: "M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  back: "M10 19l-7-7m0 0l7-7m-7 7h18",
  next: "M14 5l7 7m0 0l-7 7m7-7H3",
  bookmark: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z",
  chevDown: "M19 9l-7 7-7-7",
  plus: "M12 4v16m8-8H4",
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  close: "M6 18L18 6M6 6l12 12",
  dots: "M12 5h.01M12 12h.01M12 19h.01",
  sparkle:
    "M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z",
  chart:
    "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
};

function Icon({ name, className = "h-4 w-4", strokeWidth = 1.75 }: { name: string; className?: string; strokeWidth?: number }) {
  const d = ICON_PATHS[name];
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={strokeWidth}>
      {(Array.isArray(d) ? d : [d]).map((p) => (
        <path key={p} strokeLinecap="round" strokeLinejoin="round" d={p} />
      ))}
    </svg>
  );
}

const FIELD_ICONS: Record<string, string> = {
  name: "user",
  email: "mail",
  phone: "phone",
  resume: "doc",
  additionalFiles: "clip",
  coverLetter: "file",
};

const FIELD_LABELS: Record<string, string> = {
  name: "Full Name",
  email: "Email Address",
  phone: "Phone Number",
  resume: "Resume / CV",
  additionalFiles: "Additional Files",
  coverLetter: "Cover Letter",
};

/* ── Small controls ────────────────────────────────────────────── */

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-[20px] w-[36px] shrink-0 rounded-full transition ${
        checked ? "bg-[#9365FF]" : "bg-[#E4E5EA] dark:bg-white/15"
      }`}
    >
      <span
        className={`absolute left-[2px] top-[2px] h-[16px] w-[16px] rounded-full bg-white shadow-sm transition ${
          checked ? "translate-x-[16px]" : ""
        }`}
      />
    </button>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: T[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-lg bg-muted/70 p-0.5">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition ${
            value === opt ? "bg-[#9365FF] text-white shadow-sm" : "text-foreground/60 hover:text-foreground"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function SelectWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      {children}
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-foreground/40">
        <Icon name="chevDown" className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
    </div>
  );
}

/** Small popover anchored under a trigger; closes on outside click. */
function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);
  return { open, setOpen, ref };
}

function StatusPill({
  status,
  onChange,
}: {
  status: JobFormData["status"];
  onChange: (s: JobFormData["status"]) => void;
}) {
  const { open, setOpen, ref } = usePopover();
  const published = status === "published";
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-[30px] items-center gap-2 rounded-full border border-border bg-surface pl-3 pr-2.5 text-[11.5px] text-foreground"
      >
        <span className={`h-[7px] w-[7px] rounded-full ${published ? "bg-[#22C55E]" : "bg-[#9365FF]"}`} />
        <span className="font-semibold">{published ? "Published" : "Draft"}</span>
        <span className="text-foreground/50">· {published ? "Live on career site" : "Not published"}</span>
        <Icon name="chevDown" className="h-3 w-3 text-foreground/50" strokeWidth={2} />
      </button>
      {open && (
        <div className="animate-scale-in absolute right-0 top-[calc(100%+6px)] z-30 w-44 rounded-xl border border-border bg-surface p-1 shadow-[0_12px_32px_-12px_rgba(17,24,39,0.25)]">
          {(["draft", "published"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                onChange(s);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] transition hover:bg-muted ${
                status === s ? "font-semibold text-[#9365FF]" : "text-foreground"
              }`}
            >
              <span className={`h-[7px] w-[7px] rounded-full ${s === "published" ? "bg-[#22C55E]" : "bg-[#9365FF]"}`} />
              {s === "published" ? "Published" : "Draft"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Shell ─────────────────────────────────────────────────────── */

export function JobEditShell({ jobId, mode = "edit", initialStep = "posting" }: JobEditShellProps) {
  const router = useRouter();
  const isCreate = mode === "create" || !jobId;

  const [job, setJob] = useState<JobDetail | null>(null);
  const [step, setStep] = useState<JobEditStep>(initialStep === "stages" ? "evaluation" : initialStep);
  const [isLoading, setIsLoading] = useState(!isCreate);
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);
  const [toast, setToast] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [companyMembers, setCompanyMembers] = useState<CompanyMember[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState<string | null>(null);
  const [memberSearch, setMemberSearch] = useState("");
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [rowMenu, setRowMenu] = useState<string | null>(null);
  const { open: recruiterOpen, setOpen: setRecruiterOpen, ref: recruiterRef } = usePopover();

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

  const loadCompanyMembers = useCallback(async () => {
    setMembersLoading(true);
    setMembersError(null);
    try {
      const response = await fetch("/api/team/directory");
      const data = (await response.json()) as {
        members?: CompanyMember[];
        message?: string;
      };
      if (!response.ok) {
        throw new Error(data.message ?? "Failed to load company employees.");
      }
      setCompanyMembers(data.members ?? []);
    } catch (error) {
      setMembersError(error instanceof Error ? error.message : "Failed to load company employees.");
    } finally {
      setMembersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (step === "team") void loadCompanyMembers();
  }, [step, loadCompanyMembers]);

  const updateForm = <K extends keyof JobFormData>(key: K, value: JobFormData[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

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

  const generateDescription = async () => {
    const title = form.title.trim();
    if (!title) {
      showToast("Enter a job title before generating with AI.");
      return;
    }

    if (form.description.trim() && !window.confirm("Replace the current description with an AI-generated one?")) {
      return;
    }

    setIsGeneratingDescription(true);
    try {
      const response = await fetch("/api/ai/job-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          team: form.team.trim() || undefined,
          location: form.location.trim() || undefined,
          workType: form.workType,
          employmentType: form.employmentType,
          salaryRange: form.salaryRange.trim() || undefined,
          notes: form.description.trim() || undefined,
        }),
      });

      const data = (await response.json()) as {
        description?: string;
        requirementTags?: string[];
        error?: string;
        message?: string;
      };

      if (!response.ok || !data.description) {
        throw new Error(data.error ?? data.message ?? "Failed to generate description.");
      }

      updateForm("description", data.description);

      if (
        form.requirementTags.length === 0 &&
        Array.isArray(data.requirementTags) &&
        data.requirementTags.length > 0
      ) {
        updateForm("requirementTags", data.requirementTags);
      }

      showToast("Description generated with AI.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Failed to generate description.");
    } finally {
      setIsGeneratingDescription(false);
    }
  };

  const currentStepIndex = WIZARD_STEPS.findIndex((s) => s.key === step);
  const nextStep = WIZARD_STEPS[currentStepIndex + 1];
  const prevStep = WIZARD_STEPS[currentStepIndex - 1];

  const stageCounts = job?.stageCounts ?? emptyStageCounts;

  const totalCandidates = useMemo(() => Object.values(stageCounts).reduce((a, b) => a + b, 0), [stageCounts]);

  const saveJob = async (e?: FormEvent, overrides?: Partial<JobFormData>) => {
    e?.preventDefault();
    if (!settings) return;
    const payloadForm = { ...form, ...overrides };

    if (!payloadForm.title.trim() || !payloadForm.description.trim()) {
      showToast("Title and description are required.");
      setStep("posting");
      return;
    }

    if (overrides) setForm(payloadForm);
    setIsSaving(true);
    try {
      if (isCreate) {
        const response = await fetch("/api/jobs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payloadForm, settings }),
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
        body: JSON.stringify({ ...payloadForm, settings }),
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
        error instanceof Error ? error.message : isCreate ? "Failed to create job." : "Failed to save job.",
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
        <Link href="/dashboard/jobs" className={BTN_PRIMARY}>
          Back to jobs
        </Link>
      </div>
    );
  }

  if (!settings) return null;

  /* ── Derived ── */

  const addTag = () => {
    const next = tagInput.trim();
    if (next && !form.requirementTags.includes(next)) {
      updateForm("requirementTags", [...form.requirementTags, next]);
    }
    setTagInput("");
  };

  const addSkill = (raw: string) => {
    const name = raw.trim();
    if (!name || settings.evaluation.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) return;
    updateSettings({ evaluation: { skills: [...settings.evaluation.skills, { name, weight: "medium" }] } });
  };

  const suggestions = Array.from(new Set([...form.requirementTags, ...SUGGESTED_CRITERIA])).filter(
    (name) => !settings.evaluation.skills.some((s) => s.name.toLowerCase() === name.toLowerCase()),
  );

  const applicationFields = settings.application.fields.length ? settings.application.fields : DEFAULT_APPLICATION_FIELDS;
  const screeningQuestions = settings.application.screeningQuestions.length
    ? settings.application.screeningQuestions
    : buildDefaultScreeningQuestions({ location: form.location, salaryRange: form.salaryRange });

  const primaryRecruiter =
    companyMembers.find((m) => m.name === form.recruiter) ??
    (form.recruiter
      ? { id: "custom-recruiter", name: form.recruiter, email: "", role: "employee", status: "active" }
      : null);

  const colleagues = settings.hiringTeam.colleagues
    .filter((name) => name !== form.recruiter)
    .map(
      (name) =>
        companyMembers.find((m) => m.name === name) ?? {
          id: `colleague-${name}`,
          name,
          email: "",
          role: "employee",
          status: "active",
        },
    );

  const removeColleague = (name: string) =>
    updateSettings({ hiringTeam: { colleagues: settings.hiringTeam.colleagues.filter((c) => c !== name) } });
  const addColleague = (name: string) => {
    if (name === form.recruiter || settings.hiringTeam.colleagues.includes(name)) return;
    updateSettings({ hiringTeam: { colleagues: [...settings.hiringTeam.colleagues, name] } });
  };
  const makePrimary = (name: string) => {
    updateForm("recruiter", name);
    removeColleague(name);
  };

  const pickerQuery = memberSearch.trim().toLowerCase();
  const pickerMembers = companyMembers.filter(
    (m) =>
      m.name !== form.recruiter &&
      !settings.hiringTeam.colleagues.includes(m.name) &&
      (!pickerQuery || m.name.toLowerCase().includes(pickerQuery) || m.email.toLowerCase().includes(pickerQuery)),
  );
  const pickerOpen = addMemberOpen || pickerQuery.length > 0;

  const stepTitle =
    step === "posting" || step === "application"
      ? isCreate
        ? "New Job"
        : job?.title || form.title || "Job"
      : WIZARD_STEPS[currentStepIndex]?.label ?? "Job";
  const stepSubtitle =
    step === "interaction"
      ? "Set up how candidates will interact during the application process."
      : step === "evaluation"
        ? "Add skills and traits to evaluate candidates. Assign weight to prioritize what matters most."
        : step === "team"
          ? "Assign a primary recruiter and add team members for this job."
          : isCreate
            ? "Configure the role, application form, and hiring workflow"
            : `${job?.team || form.team || "Untitled team"} · ${totalCandidates} in pipeline`;

  const greeting = settings.candidateInteraction.greetingMessage ?? "";
  const contactName = settings.candidateInteraction.contactPerson || form.recruiter || "";

  /* ── Footer (shared) ── */

  const footer = (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
      {prevStep ? (
        <button
          type="button"
          onClick={() => setStep(prevStep.key)}
          className="inline-flex h-[34px] items-center gap-2 rounded-lg border border-border bg-surface px-3.5 text-[12px] font-medium text-foreground transition hover:bg-muted"
        >
          <Icon name="back" className="h-3.5 w-3.5" strokeWidth={2} />
          Previous Stage
        </button>
      ) : (
        <span />
      )}
      <div className="flex gap-2.5">
        {isCreate ? (
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void saveJob(undefined, { status: "draft" })}
            className={BTN_GHOST}
          >
            <Icon name="bookmark" className="h-4 w-4" />
            Save as Draft
          </button>
        ) : (
          <button type="button" disabled={isSaving} onClick={() => void saveJob()} className={BTN_GHOST}>
            <Icon name="bookmark" className="h-4 w-4" />
            {isSaving ? "Saving…" : "Save"}
          </button>
        )}
        {nextStep ? (
          <button type="button" onClick={() => setStep(nextStep.key)} className={BTN_PRIMARY}>
            Next Stage
            <Icon name="next" className="h-4 w-4" strokeWidth={2} />
          </button>
        ) : (
          <button type="submit" disabled={isSaving} className={BTN_PRIMARY}>
            {isSaving ? (isCreate ? "Creating…" : "Saving…") : isCreate ? "Create Job" : "Save & finish"}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <form onSubmit={saveJob} className="animate-fade-up w-full pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/dashboard/jobs"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-foreground/70 transition hover:text-[#9365FF]"
          >
            <Icon name="back" className="h-3.5 w-3.5" strokeWidth={2} />
            Back to Jobs
          </Link>
          <h1 className="mt-3 text-[26px] font-bold tracking-[-0.02em] text-foreground">{stepTitle}</h1>
          <p className="mt-1 text-[12.5px] text-foreground/55">{stepSubtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          {!isCreate && job && jobId && (
            <>
              <button
                type="button"
                onClick={() => void togglePin()}
                title={job.pinned ? "Unpin" : "Pin to top"}
                className={`grid h-[30px] w-[30px] place-content-center rounded-full border border-border transition ${
                  job.pinned ? LAVENDER : "bg-surface text-foreground/55 hover:text-foreground"
                }`}
              >
                <Icon name="bookmark" className="h-3.5 w-3.5" />
              </button>
              <Link
                href={`/dashboard/jobs/${jobId}/analytics`}
                title="Analytics"
                className="grid h-[30px] w-[30px] place-content-center rounded-full border border-border bg-surface text-foreground/55 transition hover:text-foreground"
              >
                <Icon name="chart" className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
          <StatusPill status={form.status} onChange={(s) => updateForm("status", s)} />
        </div>
      </div>

      {/* Stepper */}
      <nav className={`${CARD} mt-5 overflow-x-auto px-3 py-2.5`} aria-label="Job setup steps">
        <ol className="flex min-w-max items-center">
          {WIZARD_STEPS.map((item, index) => {
            const active = item.key === step;
            return (
              <li key={item.key} className="flex items-center">
                {index > 0 && <span className="mx-2 h-px w-8 bg-border sm:w-12 lg:w-16" />}
                <button
                  type="button"
                  onClick={() => setStep(item.key)}
                  aria-current={active ? "step" : undefined}
                  className={`inline-flex h-[34px] items-center gap-2 rounded-full px-4 text-[12px] font-medium transition ${
                    active
                      ? "bg-[#9365FF] text-white shadow-[0_6px_14px_-6px_rgba(147,101,255,0.7)]"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon name={item.icon} className="h-4 w-4" />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* ── Job details ── */}
      {step === "posting" && (
        <section className={`${CARD} mt-5 p-5 sm:p-7`}>
          <div className="space-y-5">
            <div>
              <label htmlFor="title" className={LABEL}>
                Job Title {REQ}
              </label>
              <input
                id="title"
                required
                value={form.title}
                onChange={(e) => updateForm("title", e.target.value)}
                placeholder="e.g. Senior Frontend Engineer"
                className={FIELD}
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="team" className={LABEL}>
                  Department {REQ}
                </label>
                <input
                  id="team"
                  required
                  value={form.team}
                  onChange={(e) => updateForm("team", e.target.value)}
                  placeholder="e.g. Engineering"
                  className={FIELD}
                />
              </div>
              <div>
                <label htmlFor="location" className={LABEL}>
                  Location {REQ}
                </label>
                <input
                  id="location"
                  required
                  value={form.location}
                  onChange={(e) => updateForm("location", e.target.value)}
                  placeholder="e.g. Bengaluru, India"
                  className={FIELD}
                />
              </div>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label htmlFor="description" className="text-[12px] font-semibold text-foreground">
                  Description {REQ}
                </label>
                <button
                  type="button"
                  onClick={() => void generateDescription()}
                  disabled={isGeneratingDescription || !form.title.trim() || isSaving}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-medium transition hover:opacity-85 disabled:opacity-50 ${LAVENDER}`}
                >
                  <Icon name="sparkle" className="h-3 w-3" />
                  {isGeneratingDescription ? "Generating…" : "Generate with AI"}
                </button>
              </div>
              <textarea
                id="description"
                required
                rows={5}
                value={form.description}
                onChange={(e) => updateForm("description", e.target.value)}
                placeholder="Describe responsibilities, requirements, and team context..."
                className={`${FIELD} h-auto min-h-[110px] resize-y py-3 leading-relaxed`}
                disabled={isGeneratingDescription}
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor="workType" className={LABEL}>
                  Work Type
                </label>
                <SelectWrap>
                  <select
                    id="workType"
                    value={form.workType}
                    onChange={(e) => updateForm("workType", e.target.value as JobFormData["workType"])}
                    className={SELECT}
                  >
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </SelectWrap>
              </div>
              <div>
                <label htmlFor="employmentType" className={LABEL}>
                  Employment
                </label>
                <SelectWrap>
                  <select
                    id="employmentType"
                    value={form.employmentType}
                    onChange={(e) => updateForm("employmentType", e.target.value as JobFormData["employmentType"])}
                    className={SELECT}
                  >
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="contract">Contract</option>
                  </select>
                </SelectWrap>
              </div>
              <div>
                <label htmlFor="salaryRange" className={LABEL}>
                  Salary Range
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] text-foreground/45">
                    ₹
                  </span>
                  <input
                    id="salaryRange"
                    value={form.salaryRange}
                    onChange={(e) => updateForm("salaryRange", e.target.value)}
                    className={`${FIELD} pl-8`}
                    placeholder="e.g. 25 – 35 LPA"
                  />
                </div>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor="status" className={LABEL}>
                  Status {REQ}
                </label>
                <SelectWrap>
                  <select
                    id="status"
                    value={form.status}
                    onChange={(e) => updateForm("status", e.target.value as JobFormData["status"])}
                    className={SELECT}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </SelectWrap>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="tags" className={LABEL}>
                  Requirement Tags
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
                    className={FIELD}
                    placeholder="Add a skill or requirement"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className={`h-[42px] shrink-0 rounded-lg px-5 text-[12.5px] font-medium transition hover:opacity-85 ${LAVENDER}`}
                  >
                    Add
                  </button>
                </div>
                {form.requirementTags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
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
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${LAVENDER}`}
                      >
                        {tag} <span aria-hidden>×</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          {footer}
        </section>
      )}

      {/* ── Application form ── */}
      {step === "application" && (
        <section className={`${CARD} mt-5 p-5 sm:p-7`}>
          <h2 className="text-[17px] font-bold text-foreground">Application Form</h2>
          <p className="mt-1 text-[12px] text-foreground/55">
            Configure which fields candidates must complete when applying.
          </p>

          <div className="mt-6 flex items-center gap-2">
            <h3 className="text-[13.5px] font-semibold text-foreground">Form Fields</h3>
            <span className={`rounded-full px-1.5 py-[1px] text-[10px] font-semibold ${LAVENDER}`}>
              {applicationFields.length}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-foreground/50">
            Choose whether each field is off, optional, or mandatory for this job application.
          </p>

          <div className="mt-3 space-y-2">
            {applicationFields.map((field, index) => (
              <div
                key={field.key}
                className="flex items-center justify-between gap-4 rounded-lg border border-border px-4 py-2.5"
              >
                <span className="flex items-center gap-3 text-[12.5px] font-medium text-foreground">
                  <span className="text-foreground/45">
                    <Icon name={FIELD_ICONS[field.key] ?? "file"} className="h-4 w-4" />
                  </span>
                  {FIELD_LABELS[field.key] ?? field.label}
                </span>
                <Segmented<FieldMode>
                  value={field.mode}
                  options={["off", "optional", "mandatory"]}
                  onChange={(modeValue) => {
                    const fields = [...applicationFields];
                    fields[index] = { ...field, mode: modeValue };
                    updateSettings({ application: { fields } });
                  }}
                />
              </div>
            ))}
          </div>

          <div className={`mt-6 flex gap-4 rounded-xl p-5 ${TINT}`}>
            <span className={`grid h-9 w-9 shrink-0 place-content-center rounded-full ${LAVENDER}`}>
              <Icon name="help" className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-[13.5px] font-semibold text-foreground">Screening Questions</h3>
              <p className="mt-1 max-w-[560px] text-[11px] leading-relaxed text-foreground/55">
                Candidates automatically see work authorization, education, years of experience, expected salary, and
                location preference questions. Answers are stored on each application for ATS review.
              </p>
              <ul className="mt-3 space-y-1.5 text-[11.5px] text-foreground/80">
                {screeningQuestions.map((question) => (
                  <li key={question.id}>
                    {question.label}
                    {question.required ? <span className="text-foreground/45"> (required)</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            {(
              [
                ["user", "Allow candidates to edit profile after applying", "allowProfileEdit"],
                ["mail", "Send auto-acknowledgement email", "autoReplyEnabled"],
                ["mail", "Send rejection message", "rejectMessageEnabled"],
              ] as const
            ).map(([icon, label, key]) => (
              <div key={key} className="flex items-center justify-between gap-4 rounded-lg border border-border px-4 py-3">
                <span className="flex items-center gap-3 text-[12.5px] font-medium text-foreground">
                  <span className="text-foreground/45">
                    <Icon name={icon} className="h-4 w-4" />
                  </span>
                  {label}
                </span>
                <Switch
                  label={label}
                  checked={settings.application[key]}
                  onChange={(v) => updateSettings({ application: { [key]: v } as Partial<JobSettings["application"]> })}
                />
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-border pt-1">{footer}</div>
        </section>
      )}

      {/* ── Candidate interaction ── */}
      {step === "interaction" && (
        <>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <section className={`${CARD} p-5 sm:p-7`}>
              <h2 className="text-[17px] font-bold text-foreground">Interaction Settings</h2>
              <p className="mt-1 text-[12px] text-foreground/55">
                Control how candidates are greeted and who they can contact.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ["enabled", "Enable candidate interaction", "Allow candidates to ask questions and connect."],
                    ["customize", "Customize interaction", "Personalize the interaction flow."],
                  ] as const
                ).map(([key, title, desc]) => (
                  <div key={key} className={`flex items-start justify-between gap-3 rounded-xl border border-border p-4 ${TINT}`}>
                    <div>
                      <p className="text-[12.5px] font-semibold text-foreground">{title}</p>
                      <p className="mt-1 text-[10.5px] leading-snug text-foreground/55">{desc}</p>
                    </div>
                    <Switch
                      label={title}
                      checked={settings.candidateInteraction[key]}
                      onChange={(v) =>
                        updateSettings({
                          candidateInteraction: { [key]: v } as Partial<JobSettings["candidateInteraction"]>,
                        })
                      }
                    />
                  </div>
                ))}
              </div>

              <div className={`mt-5 space-y-5 ${settings.candidateInteraction.enabled ? "" : "pointer-events-none opacity-50"}`}>
                <div>
                  <label htmlFor="greeting" className="text-[12px] font-semibold text-foreground">
                    Greeting message {REQ}
                  </label>
                  <p className="mb-1.5 mt-0.5 text-[10.5px] text-foreground/50">
                    This message will be shown to candidates at the start.
                  </p>
                  <div className="relative">
                    <textarea
                      id="greeting"
                      rows={3}
                      maxLength={GREETING_MAX}
                      value={greeting}
                      onChange={(e) => updateSettings({ candidateInteraction: { greetingMessage: e.target.value } })}
                      className={`${FIELD} h-auto min-h-[84px] resize-none pb-6 pt-3`}
                    />
                    <span className="pointer-events-none absolute bottom-2 right-3 text-[10px] text-foreground/40">
                      {greeting.length} / {GREETING_MAX}
                    </span>
                  </div>
                </div>
                <div>
                  <label htmlFor="contact" className="text-[12px] font-semibold text-foreground">
                    Contact person {REQ}
                  </label>
                  <p className="mb-1.5 mt-0.5 text-[10.5px] text-foreground/50">
                    Enter the name of the person candidates can reach out to.
                  </p>
                  <input
                    id="contact"
                    value={contactName}
                    onChange={(e) => updateSettings({ candidateInteraction: { contactPerson: e.target.value } })}
                    className={FIELD}
                    placeholder="Primary contact for candidates"
                  />
                </div>
              </div>
            </section>

            <section className={`${CARD} p-5 sm:p-7`}>
              <h2 className="text-[14px] font-semibold text-foreground">Candidate Preview</h2>
              <p className="mt-1 text-[11px] text-foreground/55">This is how candidates will see the interaction.</p>
              <div className="mt-4 min-h-[260px] rounded-xl bg-linear-to-br from-[#F6F4FE] via-[#F3F0FE] to-[#E9E1FF] p-5 dark:from-white/[0.03] dark:via-[#9365FF]/5 dark:to-[#9365FF]/15">
                {settings.candidateInteraction.enabled ? (
                  <div className="flex items-start gap-2.5">
                    <span className={`grid h-7 w-7 shrink-0 place-content-center rounded-full text-[11px] font-bold ${LAVENDER}`}>
                      {(contactName || "C").charAt(0).toUpperCase()}
                    </span>
                    <p className="max-w-[80%] rounded-xl rounded-tl-sm bg-surface px-3.5 py-2.5 text-[12px] text-foreground shadow-sm">
                      {greeting || "…"}
                    </p>
                  </div>
                ) : (
                  <p className="pt-20 text-center text-[12px] text-foreground/45">Candidate interaction is turned off.</p>
                )}
              </div>
            </section>
          </div>
          {footer}
        </>
      )}

      {/* ── Evaluation ── */}
      {step === "evaluation" && (
        <>
          <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
            <section className={`${CARD} p-5 sm:p-7`}>
              <h2 className="text-[15px] font-bold text-foreground">Add Evaluation Criteria</h2>
              <p className="mt-1 text-[11.5px] text-foreground/55">Search or add the skills and traits you want to evaluate.</p>
              <div className="relative mt-4">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40">
                  <Icon name="search" className="h-4 w-4" strokeWidth={2} />
                </span>
                <input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill(skillInput);
                      setSkillInput("");
                    }
                  }}
                  placeholder="e.g. Leadership, React, Communication"
                  className={`${FIELD} pl-10 pr-20`}
                />
                <button
                  type="button"
                  onClick={() => {
                    addSkill(skillInput);
                    setSkillInput("");
                  }}
                  className="absolute right-1.5 top-1/2 h-[30px] -translate-y-1/2 rounded-md bg-[#9365FF] px-4 text-[12px] font-medium text-white transition hover:bg-[#7f4dff]"
                >
                  Add
                </button>
              </div>
              {suggestions.length > 0 && (
                <>
                  <p className="mt-4 text-[11.5px] font-semibold text-foreground">Suggested Criteria</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {suggestions.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => addSkill(name)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-[11px] text-foreground transition hover:border-[#D9CCFF] hover:text-[#9365FF]"
                      >
                        <Icon name="plus" className="h-3 w-3" strokeWidth={2} />
                        {name}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </section>

            <section className={`${CARD} p-5 sm:p-7`}>
              <h2 className="text-[15px] font-bold text-foreground">
                Selected Criteria ({settings.evaluation.skills.length})
              </h2>
              <p className="mt-1 text-[11.5px] text-foreground/55">Manage the criteria and set their importance.</p>
              {settings.evaluation.skills.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-border py-8 text-center text-[12px] text-foreground/45">
                  No criteria yet. Add skills on the left.
                </p>
              ) : (
                <div className="mt-4 space-y-2">
                  {settings.evaluation.skills.map((skill, index) => (
                    <div
                      key={skill.name}
                      className="flex items-center gap-3 rounded-lg border border-border px-3.5 py-2.5"
                    >
                      <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-foreground">
                        {skill.name}
                      </span>
                      <Segmented
                        value={skill.weight}
                        options={["low", "medium", "high"]}
                        onChange={(weight) => {
                          const skills = [...settings.evaluation.skills];
                          skills[index] = { ...skill, weight };
                          updateSettings({ evaluation: { skills } });
                        }}
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${skill.name}`}
                        onClick={() =>
                          updateSettings({
                            evaluation: { skills: settings.evaluation.skills.filter((s) => s.name !== skill.name) },
                          })
                        }
                        className="grid h-6 w-6 place-content-center rounded-full text-foreground/45 transition hover:bg-muted hover:text-foreground"
                      >
                        <Icon name="close" className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
          {footer}
        </>
      )}

      {/* ── Hiring team ── */}
      {step === "team" && (
        <>
          <section className={`${CARD} mt-5 p-5 sm:p-7`}>
            {/* Primary recruiter */}
            <div className={`rounded-xl p-5 ${TINT}`}>
              <h2 className="text-[14px] font-semibold text-foreground">Primary Recruiter {REQ}</h2>
              <p className="mt-1 text-[11px] text-foreground/55">
                Main point of contact · Receives candidate submissions, stage updates, and primary notifications.
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
                {primaryRecruiter ? (
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-content-center rounded-full bg-[#FFE4D3] text-[11.5px] font-bold text-[#C2620A] dark:bg-orange-500/15 dark:text-orange-300">
                      {memberInitials(primaryRecruiter.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-[13px] font-semibold text-foreground">{primaryRecruiter.name}</p>
                        <span className={`rounded-full px-2 py-[1px] text-[9.5px] font-medium ${LAVENDER}`}>
                          ★ Primary Recruiter
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[10.5px] text-foreground/50">
                        {[primaryRecruiter.email, roleBadgeLabel(primaryRecruiter.role), "Full access & notification recipient"]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-[12px] text-foreground/50">No primary recruiter selected yet.</p>
                )}
                <div ref={recruiterRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setRecruiterOpen((v) => !v)}
                    className="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-[11.5px] font-medium text-foreground transition hover:bg-muted"
                  >
                    {primaryRecruiter ? "Change" : "Choose"}
                    <Icon name="chevDown" className="h-3 w-3" strokeWidth={2} />
                  </button>
                  {recruiterOpen && (
                    <div className="animate-scale-in absolute right-0 top-[calc(100%+6px)] z-30 max-h-64 w-64 overflow-y-auto rounded-xl border border-border bg-surface p-1 shadow-[0_12px_32px_-12px_rgba(17,24,39,0.25)]">
                      {membersLoading ? (
                        <p className="px-3 py-2 text-[12px] text-foreground/50">Loading…</p>
                      ) : companyMembers.length === 0 ? (
                        <p className="px-3 py-2 text-[12px] text-foreground/50">No company people yet.</p>
                      ) : (
                        companyMembers.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              makePrimary(m.name);
                              setRecruiterOpen(false);
                            }}
                            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-muted ${
                              m.name === form.recruiter ? "bg-muted" : ""
                            }`}
                          >
                            <span className={`grid h-6 w-6 shrink-0 place-content-center rounded-full text-[9px] font-bold ${LAVENDER}`}>
                              {memberInitials(m.name)}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-[12px] font-medium text-foreground">{m.name}</span>
                              <span className="block truncate text-[10px] text-foreground/50">{m.email}</span>
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="my-6 h-px bg-border" />

            {/* Team members */}
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[14px] font-semibold text-foreground">Team Members</h2>
              <span className="rounded-md bg-muted px-2 py-[1px] text-[10px] font-medium text-foreground/60">
                Collaborators ({colleagues.length + (primaryRecruiter ? 1 : 0)})
              </span>
            </div>
            <p className="mt-1 text-[11px] text-foreground/55">
              Interviewers, evaluators, and hiring managers with stage-specific feedback access.
            </p>

            <div className="mt-3 flex gap-2.5">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40">
                  <Icon name="search" className="h-4 w-4" strokeWidth={2} />
                </span>
                <input
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search by name or email..."
                  className={`${FIELD} h-[38px] pl-10`}
                  aria-label="Search employees"
                />
              </div>
              <button
                type="button"
                onClick={() => setAddMemberOpen((v) => !v)}
                className={`inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-4 text-[12px] font-medium transition ${
                  addMemberOpen
                    ? "border-transparent bg-[#9365FF] text-white"
                    : "border-[#C9B6FF] bg-surface text-[#9365FF] hover:bg-[#F3F0FE] dark:border-[#9365FF]/50 dark:hover:bg-[#9365FF]/10"
                }`}
              >
                <Icon name="plus" className="h-3.5 w-3.5" strokeWidth={2} />
                Add Member
              </button>
            </div>

            {pickerOpen && (
              <div className="mt-2 max-h-60 overflow-y-auto rounded-xl border border-border">
                {membersLoading ? (
                  <p className="px-4 py-3 text-[12px] text-foreground/50">Loading people…</p>
                ) : membersError ? (
                  <div className="px-4 py-3 text-[12px]">
                    <span className="text-[#D93636] dark:text-[#F87171]">{membersError}</span>{" "}
                    <button type="button" onClick={() => void loadCompanyMembers()} className="font-medium text-[#9365FF]">
                      Try again
                    </button>
                  </div>
                ) : pickerMembers.length === 0 ? (
                  <p className="px-4 py-3 text-[12px] text-foreground/50">
                    {companyMembers.length === 0 ? (
                      <>
                        No company people yet.{" "}
                        <Link href="/dashboard/team" className="font-medium text-[#9365FF] hover:underline">
                          Invite teammates
                        </Link>
                      </>
                    ) : pickerQuery ? (
                      <>No match for &ldquo;{memberSearch.trim()}&rdquo;</>
                    ) : (
                      "Everyone is already on this job."
                    )}
                  </p>
                ) : (
                  pickerMembers.map((m) => (
                    <div key={m.id} className="flex items-center gap-3 border-b border-border px-4 py-2.5 last:border-b-0">
                      <span className={`grid h-7 w-7 shrink-0 place-content-center rounded-full text-[10px] font-bold ${LAVENDER}`}>
                        {memberInitials(m.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-medium text-foreground">{m.name}</p>
                        <p className="truncate text-[10.5px] text-foreground/50">
                          {m.email} · {roleBadgeLabel(m.role)}
                          {m.status === "invited" ? " · Pending" : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addColleague(m.name)}
                        className="h-[28px] rounded-md bg-[#9365FF] px-3 text-[11px] font-medium text-white transition hover:bg-[#7f4dff]"
                      >
                        Add
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            <div className={`mt-3 overflow-hidden rounded-xl border border-border ${TINT}`}>
              {!primaryRecruiter && colleagues.length === 0 ? (
                <p className="px-4 py-6 text-center text-[12px] text-foreground/45">
                  No team members yet. Use Add Member to bring people onto this job.
                </p>
              ) : (
                [
                  ...(primaryRecruiter ? [{ member: primaryRecruiter, primary: true }] : []),
                  ...colleagues.map((member) => ({ member, primary: false })),
                ].map(({ member, primary }) => (
                  <div key={member.id} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0">
                    <span
                      className={`grid h-9 w-9 shrink-0 place-content-center rounded-full text-[11px] font-bold ${
                        primary
                          ? "bg-[#FFE4D3] text-[#C2620A] dark:bg-orange-500/15 dark:text-orange-300"
                          : "bg-[#ECEEF3] text-foreground/60 dark:bg-white/10"
                      }`}
                    >
                      {memberInitials(member.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-[12.5px] font-semibold text-foreground">{member.name}</p>
                        {primary ? (
                          <span className={`rounded-full px-2 py-[1px] text-[9.5px] font-medium ${LAVENDER}`}>
                            ★ Primary Recruiter
                          </span>
                        ) : (
                          <span className="rounded-md bg-muted px-2 py-[1px] text-[9.5px] font-medium text-foreground/60">
                            Interviewer
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[10.5px] text-foreground/50">
                        {[
                          member.email,
                          roleBadgeLabel(member.role),
                          primary ? "Full access" : "Candidate evaluation & notes",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <div className="relative">
                      <button
                        type="button"
                        aria-label={`Options for ${member.name}`}
                        onClick={() => setRowMenu((v) => (v === member.id ? null : member.id))}
                        className="grid h-7 w-7 place-content-center rounded-full text-foreground/50 transition hover:bg-muted hover:text-foreground"
                      >
                        <Icon name="dots" className="h-4 w-4" strokeWidth={2.5} />
                      </button>
                      {rowMenu === member.id && (
                        <>
                          <button
                            type="button"
                            aria-label="Close menu"
                            className="fixed inset-0 z-20 cursor-default"
                            onClick={() => setRowMenu(null)}
                          />
                          <div className="animate-scale-in absolute right-0 top-[calc(100%+4px)] z-30 w-44 rounded-xl border border-border bg-surface p-1 shadow-[0_12px_32px_-12px_rgba(17,24,39,0.25)]">
                            {!primary && (
                              <button
                                type="button"
                                onClick={() => {
                                  makePrimary(member.name);
                                  setRowMenu(null);
                                }}
                                className="w-full rounded-lg px-2.5 py-2 text-left text-[12px] text-foreground transition hover:bg-muted"
                              >
                                Make primary recruiter
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (primary) updateForm("recruiter", "");
                                else removeColleague(member.name);
                                setRowMenu(null);
                              }}
                              className="w-full rounded-lg px-2.5 py-2 text-left text-[12px] text-[#E5484D] transition hover:bg-muted"
                            >
                              Remove from job
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
          {footer}
        </>
      )}

      {toast && (
        <div className="animate-fade-up fixed bottom-6 right-6 z-50 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground shadow-[0_8px_30px_-8px_rgba(var(--shadow-color),0.2)]">
          {toast}
        </div>
      )}
    </form>
  );
}
