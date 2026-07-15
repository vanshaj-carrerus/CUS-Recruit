import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Briefcase,
  CalendarPlus,
  FileText,
  Linkedin,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  Tag,
  Upload,
  User,
  Wallet,
} from "lucide-react";
import clsx from "clsx";
import {
  CURRENCIES,
  DEPARTMENTS,
  ROLES,
  TAG_OPTIONS,
} from "@/data/mockCandidates";
import type { Candidate, JobOption, PipelineStatus } from "@/lib/types";
import {
  PIPELINE_STATUSES,
  getFullName,
  getInitials,
  toUiStatus,
} from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { StarRating } from "./StarRating";
import { FloatingActionBar } from "./FloatingActionBar";
import { CountryCodeSelect } from "./CountryCodeSelect";
import { PillTags } from "./PillTags";

type Props = {
  candidate: Candidate;
  jobs: JobOption[];
  apiBase: string | null;
  authorName: string;
  onBack: () => void;
  onChange: (candidate: Candidate) => void;
  onUploadResume: (file: File) => Promise<void>;
};

type Tab = "profile" | "comments";

export function CandidateProfile({
  candidate,
  jobs,
  apiBase,
  authorName,
  onBack,
  onChange,
  onUploadResume,
}: Props) {
  const [tab, setTab] = useState<Tab>("profile");
  const [tagQuery, setTagQuery] = useState("");
  const [commentDraft, setCommentDraft] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [jobPickerOpen, setJobPickerOpen] = useState(false);

  function patch(partial: Partial<Candidate>) {
    onChange({ ...candidate, ...partial });
  }

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2000);
  }

  function addComment() {
    const body = commentDraft.trim();
    if (!body) return;
    patch({
      comments: [
        {
          id: crypto.randomUUID(),
          author: authorName || "You",
          body,
          createdAt: new Date().toISOString(),
        },
        ...candidate.comments,
      ],
    });
    setCommentDraft("");
    flash("Comment saved");
  }

  async function handleResume(file: File) {
    setUploading(true);
    try {
      await onUploadResume(file);
      flash("Resume uploaded");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function attachJob(job: JobOption) {
    patch({
      jobId: job.id,
      jobs: [
        {
          id: job.id,
          title: job.title,
          status: candidate.pipelineStatus,
          selected: true,
        },
      ],
      department: candidate.department || job.team || "General",
      role: candidate.role || job.title,
    });
    setJobPickerOpen(false);
    flash(`Attached to ${job.title}`);
  }

  function scheduleMeeting() {
    const when = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const body = `Meeting scheduled for ${new Date(when).toLocaleString()}`;
    patch({
      meetingAt: when,
      comments: [
        {
          id: crypto.randomUUID(),
          author: authorName || "You",
          body,
          createdAt: new Date().toISOString(),
        },
        ...candidate.comments,
      ],
    });
    flash("Meeting scheduled for tomorrow");
  }

  function toggleNurture() {
    const next = !candidate.nurtured;
    const tags = new Set(candidate.tags);
    if (next) tags.add("Nurture");
    else tags.delete("Nurture");
    patch({
      nurtured: next,
      tags: Array.from(tags),
      comments: next
        ? [
            {
              id: crypto.randomUUID(),
              author: authorName || "You",
              body: "Added to nurture sequence",
              createdAt: new Date().toISOString(),
            },
            ...candidate.comments,
          ]
        : candidate.comments,
    });
    flash(next ? "Added to nurture" : "Removed from nurture");
  }

  const tagSuggestions = TAG_OPTIONS.filter(
    (t) =>
      t.toLowerCase().includes(tagQuery.toLowerCase()) &&
      !candidate.tags.includes(t),
  );

  const resumeHref =
    candidate.resumeUrl && apiBase
      ? candidate.resumeUrl.startsWith("http")
        ? candidate.resumeUrl
        : `${apiBase}${candidate.resumeUrl}`
      : null;

  return (
    <div className="fade-in relative flex min-h-0 flex-1 flex-col">
      <header className="shrink-0 border-b border-border/70 px-4 pt-3.5 pb-0">
        <button
          type="button"
          onClick={onBack}
          className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-muted transition hover:text-fg"
        >
          <ArrowLeft className="size-3.5" />
          Candidates
        </button>

        <div className="flex items-start gap-3 pb-3">
          <span
            className={`flex size-12 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tracking-wide text-white ${candidate.avatarColor}`}
          >
            {getInitials(candidate)}
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-[16px] font-semibold tracking-tight text-fg">
                {getFullName(candidate) || "Untitled"}
              </h1>
              <StatusBadge status={candidate.status} />
              {candidate.nurtured ? (
                <span className="text-[10px] font-semibold tracking-wide text-danger uppercase">
                  Nurture
                </span>
              ) : null}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <StarRating
                value={candidate.rating}
                onChange={(rating) => patch({ rating })}
              />
              <button
                type="button"
                onClick={() => setTab("comments")}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted transition hover:text-fg"
              >
                <MessageSquarePlus className="size-3.5" />
                Review
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-5">
          {(["profile", "comments"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={clsx(
                "-mb-px border-b-2 pb-2.5 text-[12px] font-semibold capitalize transition",
                tab === key
                  ? "border-primary text-fg"
                  : "border-transparent text-muted hover:text-fg-secondary",
              )}
            >
              {key}
            </button>
          ))}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 pb-24">
        {tab === "profile" ? (
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-3">
              <Field label="First name" icon={<User className="size-3.5" />}>
                <input
                  value={candidate.firstName}
                  onChange={(e) => patch({ firstName: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Last name" icon={<User className="size-3.5" />}>
                <input
                  value={candidate.lastName}
                  onChange={(e) => patch({ lastName: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Email" icon={<Mail className="size-3.5" />}>
              <input
                type="email"
                value={candidate.email}
                onChange={(e) => patch({ email: e.target.value })}
                className={inputClass}
              />
            </Field>

            <Field label="Phone" icon={<Phone className="size-3.5" />}>
              <div className="flex gap-2">
                <CountryCodeSelect
                  value={candidate.phoneCountryCode}
                  onChange={(phoneCountryCode) => patch({ phoneCountryCode })}
                />
                <input
                  type="tel"
                  value={candidate.phone}
                  onChange={(e) => patch({ phone: e.target.value })}
                  className={clsx(inputClass, "min-w-0 flex-1")}
                  placeholder="Phone number"
                />
              </div>
            </Field>

            <Field label="LinkedIn" icon={<Linkedin className="size-3.5" />}>
              <input
                type="url"
                value={candidate.linkedinUrl}
                onChange={(e) => patch({ linkedinUrl: e.target.value })}
                className={inputClass}
                placeholder="https://linkedin.com/in/…"
              />
            </Field>

            <Field label="Locations" icon={<MapPin className="size-3.5" />}>
              <PillTags
                values={candidate.locations}
                onChange={(locations) => patch({ locations })}
                placeholder="Add location"
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Department" icon={<Briefcase className="size-3.5" />}>
                <select
                  value={candidate.department}
                  onChange={(e) => patch({ department: e.target.value })}
                  className={inputClass}
                >
                  {!DEPARTMENTS.includes(candidate.department) &&
                  candidate.department ? (
                    <option value={candidate.department}>
                      {candidate.department}
                    </option>
                  ) : null}
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Role" icon={<Briefcase className="size-3.5" />}>
                <select
                  value={candidate.role}
                  onChange={(e) => patch({ role: e.target.value })}
                  className={inputClass}
                >
                  {!ROLES.includes(candidate.role) && candidate.role ? (
                    <option value={candidate.role}>{candidate.role}</option>
                  ) : null}
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Pipeline status" icon={<Tag className="size-3.5" />}>
              <select
                value={candidate.pipelineStatus}
                onChange={(e) => {
                  const pipelineStatus = e.target.value as PipelineStatus;
                  patch({
                    pipelineStatus,
                    status: toUiStatus(pipelineStatus),
                    jobs: candidate.jobs.map((j) => ({
                      ...j,
                      status: pipelineStatus,
                    })),
                  });
                }}
                className={inputClass}
              >
                {PIPELINE_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Tags" icon={<Tag className="size-3.5" />}>
              <div className="flex flex-wrap gap-1.5">
                {candidate.tags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      patch({ tags: candidate.tags.filter((x) => x !== t) })
                    }
                    className="chip"
                  >
                    {t} ×
                  </button>
                ))}
              </div>
              <input
                value={tagQuery}
                onChange={(e) => setTagQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && tagQuery.trim()) {
                    e.preventDefault();
                    const next = tagQuery.trim();
                    if (!candidate.tags.includes(next)) {
                      patch({ tags: [...candidate.tags, next] });
                    }
                    setTagQuery("");
                  }
                }}
                className={clsx(inputClass, "mt-2")}
                placeholder="Add tag"
              />
              {tagQuery && tagSuggestions.length > 0 ? (
                <ul className="mt-1.5 overflow-hidden rounded-xl border border-border bg-surface-raised panel-shadow">
                  {tagSuggestions.map((t) => (
                    <li key={t}>
                      <button
                        type="button"
                        className="w-full px-3 py-2 text-left text-[12px] text-fg-secondary transition hover:bg-surface-hover hover:text-fg"
                        onClick={() => {
                          patch({ tags: [...candidate.tags, t] });
                          setTagQuery("");
                        }}
                      >
                        {t}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </Field>

            <Field label="Expected salary" icon={<Wallet className="size-3" />}>
              <div className="flex gap-2">
                <select
                  value={candidate.salaryCurrency}
                  onChange={(e) => patch({ salaryCurrency: e.target.value })}
                  className="field-input w-20 shrink-0"
                >
                  {!CURRENCIES.includes(candidate.salaryCurrency) &&
                  candidate.salaryCurrency ? (
                    <option value={candidate.salaryCurrency}>
                      {candidate.salaryCurrency}
                    </option>
                  ) : null}
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={candidate.expectedSalary ?? ""}
                  onChange={(e) =>
                    patch({
                      expectedSalary: e.target.value
                        ? Number(e.target.value)
                        : null,
                    })
                  }
                  className={clsx(inputClass, "min-w-0 flex-1")}
                  placeholder="0"
                  min={0}
                />
              </div>
            </Field>

            {candidate.meetingAt ? (
              <div className="rounded-lg border border-border px-3 py-2.5">
                <div className="mb-0.5 flex items-center gap-1.5 text-[11px] font-medium text-fg-secondary">
                  <CalendarPlus className="size-3" />
                  Meeting
                </div>
                <p className="text-[12px] text-muted">
                  {new Date(candidate.meetingAt).toLocaleString()}
                </p>
              </div>
            ) : null}

            <section>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="field-label mb-0">Jobs</h2>
                <button
                  type="button"
                  onClick={() => setJobPickerOpen((v) => !v)}
                  className="text-[11px] text-muted transition hover:text-fg"
                >
                  {jobPickerOpen ? "Cancel" : "Change"}
                </button>
              </div>
              {candidate.jobs.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-5 text-center text-[12px] text-muted">
                  No job attached
                </p>
              ) : (
                <ul className="flex flex-col gap-1">
                  {candidate.jobs.map((job) => (
                    <li
                      key={job.id}
                      className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-surface-hover"
                    >
                      <Briefcase className="size-3.5 shrink-0 text-muted" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] text-fg">{job.title}</p>
                        <p className="text-[11px] text-muted capitalize">
                          {job.status}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {jobPickerOpen ? (
                <ul className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-border">
                  {jobs.map((job) => (
                    <li key={job.id}>
                      <button
                        type="button"
                        onClick={() => attachJob(job)}
                        className={clsx(
                          "w-full px-3 py-2 text-left text-[12px] transition hover:bg-surface-hover",
                          job.id === candidate.jobId
                            ? "text-fg"
                            : "text-fg-secondary",
                        )}
                      >
                        {job.title}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>

            <section>
              <h2 className="field-label">Resume</h2>
              {resumeHref ? (
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mb-2 flex items-center gap-2 rounded-lg px-2 py-2 text-[12px] text-fg-secondary transition hover:bg-surface-hover hover:text-fg"
                >
                  <FileText className="size-3.5" />
                  {candidate.resumeName || "View resume"}
                </a>
              ) : null}
              <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border px-4 py-7 text-center transition hover:border-hover-border hover:bg-surface-hover/50">
                <Upload className="size-4 text-muted" />
                <span className="text-[12px] text-fg-secondary">
                  {uploading
                    ? "Uploading…"
                    : candidate.resumeName
                      ? "Replace file"
                      : "Upload resume"}
                </span>
                <span className="text-[10px] text-muted">PDF or DOC · 10MB</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleResume(file);
                    e.target.value = "";
                  }}
                />
              </label>
            </section>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <input
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                placeholder="Write a comment…"
                className={clsx(inputClass, "flex-1")}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addComment();
                  }
                }}
              />
              <button
                type="button"
                onClick={addComment}
                className="btn-primary px-4 text-[12px]"
              >
                Post
              </button>
            </div>
            {candidate.comments.length === 0 ? (
              <p className="py-12 text-center text-[12px] text-muted">
                No comments yet
              </p>
            ) : (
              <ul className="flex flex-col gap-1">
                {candidate.comments.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-xl px-2.5 py-2.5 transition hover:bg-surface-raised"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2 text-[10px] text-muted">
                      <span className="font-semibold text-fg-secondary">
                        {c.author}
                      </span>
                      <time dateTime={c.createdAt}>
                        {new Date(c.createdAt).toLocaleDateString()}
                      </time>
                    </div>
                    <p className="text-[13px] leading-relaxed text-fg">
                      {c.body}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <FloatingActionBar
        onJob={() => setJobPickerOpen(true)}
        onMeeting={scheduleMeeting}
        onNurture={toggleNurture}
      />

      {toast ? (
        <div className="absolute bottom-[4.75rem] left-1/2 z-30 -translate-x-1/2 rounded-full bg-primary px-3.5 py-1.5 text-[11px] font-semibold text-primary-fg panel-shadow">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

const inputClass = "field-input";

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="field-label">
        <span className="opacity-70">{icon}</span>
        {label}
      </span>
      {children}
    </label>
  );
}
