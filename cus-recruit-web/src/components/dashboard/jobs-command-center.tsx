"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { useSession } from "@/hooks/use-session";
import { redirectIfDeactivated } from "@/lib/api-auth";
import { formatRelativeTime, formatShortDate } from "@/lib/time";
import type { JobWithCounts } from "@/lib/types";

const CARD = "rounded-2xl border border-transparent bg-surface dark:border-border";
const LAVENDER = "bg-[#EEEAFD] text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]";

const AVATAR_TONES = [
  "bg-[#FDE4EC] text-[#D6336C] dark:bg-rose-500/15 dark:text-rose-300",
  "bg-[#FFF1D6] text-[#B7791F] dark:bg-amber-500/15 dark:text-amber-300",
  "bg-[#E0F2FE] text-[#0369A1] dark:bg-sky-500/15 dark:text-sky-300",
  "bg-[#EEEAFD] text-[#7C4DFF] dark:bg-violet-500/15 dark:text-violet-300",
  "bg-[#DCFCE7] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-300",
];

const ROLE_TYPES = [
  { value: "full-time", label: "Full-Time" },
  { value: "part-time", label: "Part-Time" },
  { value: "contract", label: "Contract" },
] as const;

const DATE_RANGES = [
  { value: "", label: "Any time" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
  { value: "365", label: "Last 12 months" },
] as const;

type StatusFilter = "all" | "draft" | "published";

type AdvancedFilters = {
  statuses: JobWithCounts["status"][];
  roleTypes: string[];
  location: string;
  recruiter: string;
  days: string;
  /** Cut-off timestamp for `days`, captured when the filter is applied. */
  since: number;
};

const EMPTY_FILTERS: AdvancedFilters = { statuses: [], roleTypes: [], location: "", recruiter: "", days: "", since: 0 };

function formatWorkType(value: string) {
  if (value === "onsite") return "On-site";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatEmploymentType(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("-");
}

function getCareerUrl(tenantSlug: string, job: { id: string; slug: string }) {
  const path = `/careers/${tenantSlug}/${job.id}-${job.slug}`;
  if (typeof window === "undefined") return path;
  return `${window.location.origin}${path}`;
}

function Icon({ d, className = "h-3.5 w-3.5" }: { d: string | string[]; className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      {(Array.isArray(d) ? d : [d]).map((p) => (
        <path key={p} strokeLinecap="round" strokeLinejoin="round" d={p} />
      ))}
    </svg>
  );
}

const I = {
  plus: "M12 4v16m8-8H4",
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  filter: "M3 4h18l-7 8.5V19l-4 2v-8.5L3 4z",
  edit: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
  chart:
    "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  copy: "M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z",
  pin: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z",
  close: "M6 18L18 6M6 6l12 12",
  reset:
    "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  chevDown: "M19 9l-7 7-7-7",
  check: "M5 13l4 4L19 7",
};

function Checkbox({ checked }: { checked: boolean }) {
  return (
    <span
      className={`grid h-[14px] w-[14px] shrink-0 place-content-center rounded-[3px] border transition ${
        checked ? "border-[#9365FF] bg-[#9365FF] text-white" : "border-foreground/25 bg-surface"
      }`}
    >
      {checked && (
        <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d={I.check} />
        </svg>
      )}
    </span>
  );
}

function FilterSelect({
  label,
  value,
  placeholder,
  options,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-[12px] font-semibold text-foreground">{label}</p>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`h-[38px] w-full appearance-none rounded-lg border border-border bg-surface px-3 pr-9 text-[12px] outline-none transition focus:border-[#9365FF] focus:ring-[3px] focus:ring-[#9365FF]/15 ${
            value ? "text-foreground" : "text-foreground/55"
          }`}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-foreground/45">
          <Icon d={I.chevDown} />
        </span>
      </div>
    </div>
  );
}

function FilterDrawer({
  open,
  initial,
  locations,
  recruiters,
  onClose,
  onApply,
}: {
  open: boolean;
  initial: AdvancedFilters;
  locations: string[];
  recruiters: string[];
  onClose: () => void;
  onApply: (f: AdvancedFilters) => void;
}) {
  const [draft, setDraft] = useState<AdvancedFilters>(initial);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const toggle = <K extends "statuses" | "roleTypes">(key: K, value: AdvancedFilters[K][number]) =>
    setDraft((d) => {
      const list = d[key] as string[];
      return {
        ...d,
        [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value],
      };
    });

  return createPortal(
    <div className="fixed inset-0 z-100 flex justify-end">
      <button
        type="button"
        aria-label="Close filters"
        onClick={onClose}
        className="absolute inset-0 bg-white/30 backdrop-blur-[6px] dark:bg-black/50"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-jobs-title"
        className="animate-slide-in-right relative flex h-full w-full max-w-[420px] flex-col bg-surface shadow-[-24px_0_60px_-20px_rgba(17,24,39,0.25)] dark:border-l dark:border-border"
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div>
            <h2 id="filter-jobs-title" className="text-[18px] font-bold text-foreground">
              Filter Jobs
            </h2>
            <p className="mt-0.5 text-[11.5px] text-foreground/55">Refine the job list to find what you need quickly.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-7 w-7 place-content-center rounded-full text-foreground/50 transition hover:bg-muted hover:text-foreground"
          >
            <Icon d={I.close} className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          <div>
            <p className="mb-2 text-[12px] font-semibold text-foreground">Status</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["published", "Published"],
                  ["draft", "Draft"],
                ] as const
              ).map(([value, label]) => {
                const on = draft.statuses.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => toggle("statuses", value)}
                    className={`inline-flex h-[30px] items-center gap-2 rounded-lg border px-3 text-[11.5px] font-medium transition ${
                      on ? `border-transparent ${LAVENDER}` : "border-border bg-surface text-foreground hover:bg-muted"
                    }`}
                  >
                    <Checkbox checked={on} />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[12px] font-semibold text-foreground">Role Type</p>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {ROLE_TYPES.map((r) => {
                const on = draft.roleTypes.includes(r.value);
                return (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => toggle("roleTypes", r.value)}
                    className="inline-flex items-center gap-2 text-[11.5px] text-foreground"
                  >
                    <Checkbox checked={on} />
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          <FilterSelect
            label="Location"
            value={draft.location}
            placeholder="Select location"
            options={locations.map((l) => ({ value: l, label: l }))}
            onChange={(location) => setDraft((d) => ({ ...d, location }))}
          />
          <FilterSelect
            label="Recruiter"
            value={draft.recruiter}
            placeholder="Select recruiter"
            options={recruiters.map((r) => ({ value: r, label: r }))}
            onChange={(recruiter) => setDraft((d) => ({ ...d, recruiter }))}
          />
          <FilterSelect
            label="Created Date"
            value={draft.days}
            placeholder="Select date range"
            options={DATE_RANGES.filter((d) => d.value).map((d) => ({ value: d.value, label: d.label }))}
            onChange={(days) => setDraft((d) => ({ ...d, days }))}
          />
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={() => setDraft(EMPTY_FILTERS)}
            className="inline-flex h-[34px] items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-[12px] font-medium text-foreground transition hover:bg-muted"
          >
            <Icon d={I.reset} />
            Reset
          </button>
          <button
            type="button"
            onClick={() => onApply(draft)}
            className="h-[34px] rounded-full bg-[#9365FF] px-5 text-[12px] font-medium text-white transition hover:bg-[#7f4dff]"
          >
            Apply Filters
          </button>
        </div>
      </aside>
    </div>,
    document.body,
  );
}

export function JobsCommandCenter() {
  const router = useRouter();
  const { hasPermission } = useSession();
  const canManageJobs = hasPermission("jobs.manage");
  const [jobs, setJobs] = useState<JobWithCounts[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [filters, setFilters] = useState<AdvancedFilters>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(""), 3500);
  }, []);

  const loadJobs = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/jobs");
      const data = (await response.json()) as {
        jobs?: JobWithCounts[];
        message?: string;
      };

      if (!response.ok) {
        if (redirectIfDeactivated(response, data, router.replace)) {
          return;
        }

        throw new Error(data.message ?? "Failed to load jobs.");
      }

      setJobs(data.jobs ?? []);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Failed to load jobs.");
    } finally {
      setIsLoading(false);
    }
  }, [router, showToast]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const totalCandidates = useMemo(
    () => jobs.reduce((sum, job) => sum + Object.values(job.stageCounts).reduce((a, b) => a + b, 0), 0),
    [jobs],
  );

  const publishedCount = useMemo(() => jobs.filter((job) => job.status === "published").length, [jobs]);
  const draftCount = jobs.length - publishedCount;

  const locations = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.location).filter(Boolean))).sort(),
    [jobs],
  );
  const recruiters = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.recruiter).filter(Boolean))).sort(),
    [jobs],
  );

  const activeFilterCount =
    filters.statuses.length +
    filters.roleTypes.length +
    (filters.location ? 1 : 0) +
    (filters.recruiter ? 1 : 0) +
    (filters.days ? 1 : 0);

  const filteredJobs = useMemo(() => {
    let result = jobs;
    if (statusFilter !== "all") result = result.filter((job) => job.status === statusFilter);
    if (filters.statuses.length) result = result.filter((job) => filters.statuses.includes(job.status));
    if (filters.roleTypes.length) result = result.filter((job) => filters.roleTypes.includes(job.employmentType));
    if (filters.location) result = result.filter((job) => job.location === filters.location);
    if (filters.recruiter) result = result.filter((job) => job.recruiter === filters.recruiter);
    if (filters.days && filters.since) {
      result = result.filter((job) => new Date(job.createdAt).getTime() >= filters.since);
    }
    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(
        (job) =>
          job.title.toLowerCase().includes(query) ||
          job.team.toLowerCase().includes(query) ||
          job.location.toLowerCase().includes(query) ||
          job.recruiter.toLowerCase().includes(query),
      );
    }
    return result;
  }, [jobs, search, statusFilter, filters]);

  const copyApplicationLink = async (job: JobWithCounts) => {
    if (job.status !== "published") {
      showToast("Publish this job before sharing the application link.");
      return;
    }

    const url = getCareerUrl(job.tenantSlug, job);

    try {
      await navigator.clipboard.writeText(url);
      showToast("Application link copied to clipboard.");
    } catch {
      showToast(url);
    }
  };

  const hasAnyFilter = Boolean(search.trim()) || statusFilter !== "all" || activeFilterCount > 0;

  return (
    <>
      <section className="animate-fade-up w-full">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-[24px] font-bold tracking-[-0.02em] text-foreground">Jobs</h1>
              <span className="rounded-md bg-muted px-2 py-[1px] text-[11px] font-semibold text-foreground/70">
                {jobs.length}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] text-foreground/55">
              Every open role in one place — publish, edit, and track how each position is performing.
            </p>
          </div>
          {canManageJobs && (
            <Link
              href="/dashboard/jobs/new"
              className="inline-flex h-[38px] items-center gap-1.5 rounded-full bg-[#9365FF] px-5 text-[13px] font-medium text-white shadow-[0_8px_18px_-8px_rgba(147,101,255,0.8)] transition hover:bg-[#7f4dff]"
            >
              <Icon d={I.plus} className="h-4 w-4" />
              New job
            </Link>
          )}
        </div>

        {/* Stats */}
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total Roles", value: jobs.length },
            { label: "Published", value: publishedCount },
            { label: "In Pipeline", value: totalCandidates },
            { label: "Open Roles", value: publishedCount },
          ].map((stat) => (
            <div key={stat.label} className={`${CARD} px-5 py-4`}>
              <p className="text-[11.5px] text-foreground/60">{stat.label}</p>
              <p className="mt-1.5 text-[22px] font-bold leading-none text-foreground tabular-nums">{stat.value}</p>
            </div>
          ))}
        </div>

        {canManageJobs && !isLoading && jobs.length === 0 && (
          <div className={`mt-5 flex flex-wrap items-start gap-4 rounded-2xl px-5 py-4 ${LAVENDER}`}>
            <span className="text-2xl">🚀</span>
            <div>
              <p className="text-[13px] font-semibold text-foreground">Ready to start hiring?</p>
              <p className="mt-1 max-w-lg text-[12.5px] leading-relaxed text-foreground/60">
                Post your first role and share it on your career site. Most teams get their first applicant within 48
                hours of publishing.
              </p>
              <Link href="/dashboard/jobs/new" className="mt-2 inline-flex text-[12.5px] font-semibold hover:underline">
                Create your first job →
              </Link>
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["all", `All Jobs (${jobs.length})`],
                ["published", `Published (${publishedCount})`],
                ["draft", `Draft (${draftCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`h-[28px] rounded-full px-3.5 text-[11.5px] font-medium transition ${
                  statusFilter === key
                    ? "bg-[#9365FF] text-white shadow-[0_6px_14px_-6px_rgba(147,101,255,0.7)]"
                    : "bg-surface text-foreground hover:text-[#9365FF] dark:border dark:border-border"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40">
                <Icon d={I.search} />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search jobs..."
                className="h-[32px] w-48 rounded-full border border-transparent bg-surface pl-8 pr-3 text-[12px] text-foreground outline-none transition placeholder:text-foreground/40 focus:border-[#9365FF] focus:ring-[3px] focus:ring-[#9365FF]/15 dark:border-border sm:w-56"
              />
            </div>
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className={`inline-flex h-[32px] items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-medium transition ${
                activeFilterCount
                  ? `border-transparent ${LAVENDER}`
                  : "border-border bg-surface text-foreground hover:bg-muted"
              }`}
            >
              <Icon d={I.filter} />
              Filter
              {activeFilterCount > 0 && (
                <span className="grid h-4 min-w-4 place-content-center rounded-full bg-[#9365FF] px-1 text-[9.5px] font-semibold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Table */}
        <div className={`${CARD} mt-4 overflow-hidden p-2.5`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="text-[11px] font-semibold text-foreground/70">
                  {["Job Title", "Location", "Recruiter", "Created", "Status", "Actions"].map((h, i, arr) => (
                    <th
                      key={h}
                      className={`bg-muted/60 px-4 py-2.5 ${i === 0 ? "rounded-l-xl" : ""} ${
                        i === arr.length - 1 ? "rounded-r-xl" : ""
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={6} className="px-4 py-14 text-center text-[12.5px] text-foreground/50">
                      Loading jobs...
                    </td>
                  </tr>
                )}

                {!isLoading &&
                  filteredJobs.map((job, index) => (
                    <tr
                      key={job.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => router.push(`/dashboard/jobs/${job.id}`)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          router.push(`/dashboard/jobs/${job.id}`);
                        }
                      }}
                      className="group cursor-pointer border-b border-border/60 transition last:border-0 hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className={`grid h-9 w-9 shrink-0 place-content-center rounded-full text-[13px] font-bold ${
                              AVATAR_TONES[index % AVATAR_TONES.length]
                            }`}
                          >
                            {job.title.charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate text-[12.5px] font-semibold text-foreground group-hover:text-[#9365FF]">
                                {job.title}
                              </p>
                              {job.pinned && (
                                <span title="Pinned" className="text-[#9365FF]">
                                  <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24">
                                    <path d={I.pin} />
                                  </svg>
                                </span>
                              )}
                            </div>
                            <p className="truncate text-[10.5px] text-foreground/45">
                              {job.team} • {formatEmploymentType(job.employmentType)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-[12px] font-semibold text-foreground">{job.location || "—"}</p>
                        <p className="text-[10.5px] text-foreground/45">{formatWorkType(job.workType)}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className={`grid h-6 w-6 place-content-center rounded-full text-[10px] font-bold ${LAVENDER}`}>
                            {(job.recruiter || "U").charAt(0).toUpperCase()}
                          </span>
                          <span className="text-[12px] text-foreground/80">{job.recruiter || "Unassigned"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-[12px] font-semibold text-foreground">{formatShortDate(job.createdAt)}</p>
                        <p className="text-[10.5px] text-foreground/45">{formatRelativeTime(job.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-[3px] text-[10.5px] font-medium ${
                            job.status === "published"
                              ? "bg-[#D7F5C8] text-[#2D6A1F] dark:bg-emerald-500/15 dark:text-emerald-300"
                              : "bg-[#FFF1D6] text-[#9A6400] dark:bg-amber-500/15 dark:text-amber-300"
                          }`}
                        >
                          <span className="h-1 w-1 rounded-full bg-current" />
                          {job.status === "published" ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div
                          className="flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                        >
                          <Link
                            href={`/dashboard/jobs/${job.id}/edit`}
                            title="Edit job"
                            aria-label={`Edit ${job.title}`}
                            className="grid h-[22px] w-[22px] place-content-center rounded-full bg-[#FFD9BF] text-[#B54A00] transition hover:scale-110 dark:bg-orange-500/20 dark:text-orange-300"
                          >
                            <Icon d={I.edit} className="h-3 w-3" />
                          </Link>
                          <button
                            type="button"
                            title="Analytics"
                            aria-label={`View analytics for ${job.title}`}
                            onClick={() => router.push(`/dashboard/jobs/${job.id}/analytics`)}
                            className="grid h-[22px] w-[22px] place-content-center rounded-full bg-[#C9E4FF] text-[#1D5FA8] transition hover:scale-110 dark:bg-sky-500/20 dark:text-sky-300"
                          >
                            <Icon d={I.chart} className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            title="Copy application link"
                            aria-label={`Copy application link for ${job.title}`}
                            onClick={() => void copyApplicationLink(job)}
                            className="grid h-[22px] w-[22px] place-content-center rounded-full bg-[#E7D4FF] text-[#7C3AED] transition hover:scale-110 dark:bg-violet-500/20 dark:text-violet-300"
                          >
                            <Icon d={I.copy} className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                {!isLoading && filteredJobs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-14 text-center">
                      <p className="text-[13px] font-medium text-foreground/60">No jobs found</p>
                      <p className="mt-1 text-[11.5px] text-foreground/45">
                        {hasAnyFilter ? "Try adjusting your search or filters." : "Create your first job to get started."}
                      </p>
                      {hasAnyFilter ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSearch("");
                            setStatusFilter("all");
                            setFilters(EMPTY_FILTERS);
                          }}
                          className="mt-3 text-[12px] font-medium text-[#9365FF] hover:underline"
                        >
                          Clear filters
                        </button>
                      ) : (
                        canManageJobs && (
                          <Link
                            href="/dashboard/jobs/new"
                            className="mt-4 inline-flex h-[34px] items-center rounded-full bg-[#9365FF] px-5 text-[12.5px] font-medium text-white"
                          >
                            Create job
                          </Link>
                        )
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <FilterDrawer
        key={filterOpen ? "open" : "closed"}
        open={filterOpen}
        initial={filters}
        locations={locations}
        recruiters={recruiters}
        onClose={() => setFilterOpen(false)}
        onApply={(f) => {
          setFilters({ ...f, since: f.days ? Date.now() - Number(f.days) * 24 * 60 * 60 * 1000 : 0 });
          setFilterOpen(false);
        }}
      />

      {toast && (
        <div className="animate-fade-up fixed bottom-6 right-6 z-50 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground shadow-[0_8px_30px_-8px_rgba(var(--shadow-color),0.2)]">
          {toast}
        </div>
      )}
    </>
  );
}
