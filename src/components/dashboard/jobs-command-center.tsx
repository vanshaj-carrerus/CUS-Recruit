"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CreateJobPanel,
  type CreateJobFormData,
} from "@/components/dashboard/create-job-panel";
import { PIPELINE_STAGES } from "@/lib/stages";
import { formatShortDate } from "@/lib/time";
import type { JobWithCounts } from "@/lib/types";

const avatarColors = [
  "bg-rose-100 text-rose-600",
  "bg-amber-100 text-amber-600",
  "bg-sky-100 text-sky-600",
  "bg-violet-100 text-violet-600",
  "bg-emerald-100 text-emerald-600",
];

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

function getCareerUrl(tenantSlug: string, jobSlug: string) {
  if (typeof window === "undefined") {
    return `/careers/${tenantSlug}/${jobSlug}`;
  }
  return `${window.location.origin}/careers/${tenantSlug}/${jobSlug}`;
}

function JobRowActions({
  job,
  editHref,
  onTogglePin,
  onAnalytics,
  onCopyLink,
}: {
  job: JobWithCounts;
  editHref: string;
  onTogglePin: () => void;
  onAnalytics: () => void;
  onCopyLink: () => void;
}) {
  return (
    <div
      className="flex items-center justify-end gap-0.5 opacity-100 transition duration-150 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <Link
        href={editHref}
        target="_blank"
        rel="noopener noreferrer"
        title="Edit job (opens in new tab)"
        aria-label={`Edit ${job.title} in new tab`}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-foreground/70 transition hover:bg-secondary hover:text-primary"
      >
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
        <span className="hidden xl:inline">Edit</span>
      </Link>
      <button
        type="button"
        title={job.pinned ? "Unpin" : "Pin to top"}
        aria-label={job.pinned ? `Unpin ${job.title}` : `Pin ${job.title}`}
        onClick={onTogglePin}
        className={`grid h-8 w-8 place-content-center rounded-lg transition ${
          job.pinned
            ? "bg-secondary text-primary"
            : "text-foreground/50 hover:bg-muted hover:text-foreground"
        }`}
      >
        <svg className="h-3.5 w-3.5" fill={job.pinned ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
      </button>
      <button
        type="button"
        title="Analytics"
        aria-label={`View analytics for ${job.title}`}
        onClick={onAnalytics}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-foreground/70 transition hover:bg-secondary hover:text-primary"
      >
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <span className="hidden xl:inline">Analytics</span>
      </button>
      <button
        type="button"
        title="Copy application link"
        aria-label={`Copy application link for ${job.title}`}
        onClick={onCopyLink}
        className="grid h-8 w-8 place-content-center rounded-lg text-foreground/50 transition hover:bg-muted hover:text-foreground"
      >
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      </button>
      <span
        className="ml-1 grid h-8 w-8 place-content-center text-foreground/25 transition group-hover:text-primary/50"
        aria-hidden
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </span>
    </div>
  );
}

export function JobsCommandCenter() {
  const router = useRouter();
  const [jobs, setJobs] = useState<JobWithCounts[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "published">("all");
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
        throw new Error(data.message ?? "Failed to load jobs.");
      }

      setJobs(data.jobs ?? []);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to load jobs.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const totalCandidates = useMemo(
    () =>
      jobs.reduce(
        (sum, job) =>
          sum + Object.values(job.stageCounts).reduce((a, b) => a + b, 0),
        0,
      ),
    [jobs],
  );

  const publishedCount = useMemo(
    () => jobs.filter((job) => job.status === "published").length,
    [jobs],
  );

  const filteredJobs = useMemo(() => {
    let result = jobs;
    if (statusFilter !== "all") {
      result = result.filter((job) => job.status === statusFilter);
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
  }, [jobs, search, statusFilter]);

  const handleCreateJob = async (data: CreateJobFormData) => {
    setIsCreating(true);

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const payload = (await response.json()) as {
        message?: string;
        job?: JobWithCounts;
      };

      if (!response.ok || !payload.job) {
        throw new Error(payload.message ?? "Failed to create job.");
      }

      setJobs((prev) => [payload.job!, ...prev]);
      setShowPanel(false);
      showToast(
        `"${payload.job.title}" created as ${
          payload.job.status === "published" ? "published" : "draft"
        }.`,
      );
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to create job.",
      );
    } finally {
      setIsCreating(false);
    }
  };

  const copyApplicationLink = async (job: JobWithCounts) => {
    if (job.status !== "published") {
      showToast("Publish this job before sharing the application link.");
      return;
    }

    const url = getCareerUrl(job.tenantSlug, job.slug);

    try {
      await navigator.clipboard.writeText(url);
      showToast("Application link copied to clipboard.");
    } catch {
      showToast(url);
    }
  };

  const togglePin = async (job: JobWithCounts) => {
    try {
      const response = await fetch(`/api/jobs/${job.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !job.pinned }),
      });

      const data = (await response.json()) as {
        job?: JobWithCounts;
        message?: string;
      };

      if (!response.ok || !data.job) {
        throw new Error(data.message ?? "Failed to update pin.");
      }

      setJobs((prev) => {
        const updated = prev.map((item) =>
          item.id === job.id ? data.job! : item,
        );
        return updated.sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          if (a.pinned && b.pinned) {
            const aTime = a.pinnedAt ? new Date(a.pinnedAt).getTime() : 0;
            const bTime = b.pinnedAt ? new Date(b.pinnedAt).getTime() : 0;
            return bTime - aTime;
          }
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
      });

      showToast(data.job.pinned ? `"${job.title}" pinned.` : `"${job.title}" unpinned.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Failed to update pin.");
    }
  };

  return (
    <>
      <section className="animate-fade-up space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Jobs
            </h1>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">
              {jobs.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowPanel(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-[0_4px_14px_-4px_rgba(79,70,229,0.5)] transition hover:-translate-y-px hover:shadow-[0_6px_20px_-4px_rgba(79,70,229,0.55)]"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            New job
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total roles", value: jobs.length },
            { label: "Published", value: publishedCount },
            { label: "In pipeline", value: totalCandidates },
            { label: "Open roles", value: publishedCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="surface-card rounded-xl border border-border px-5 py-4 transition hover:shadow-[0_8px_30px_-12px_rgba(15,23,42,0.12)]"
            >
              <p className="text-xs font-medium text-foreground/50">{stat.label}</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="surface-card overflow-hidden rounded-xl border border-border">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <svg
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/35"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search jobs..."
                  className="w-52 rounded-lg border border-border bg-muted py-1.5 pl-9 pr-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                />
              </div>

              <div className="flex rounded-lg border border-border bg-muted p-0.5">
                {(["all", "published", "draft"] as const).map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setStatusFilter(filter)}
                    className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition ${
                      statusFilter === filter
                        ? "bg-white text-foreground shadow-sm"
                        : "text-foreground/50 hover:text-foreground"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-medium uppercase tracking-wider text-foreground/45">
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Stages</th>
                  <th className="px-5 py-3">Created</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Recruiter</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="w-[1%] whitespace-nowrap px-5 py-3 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center text-sm text-foreground/50">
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
                      className="group cursor-pointer border-b border-border/70 transition last:border-0 hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`grid h-9 w-9 shrink-0 place-content-center rounded-lg text-sm font-bold ${
                              avatarColors[index % avatarColors.length]
                            }`}
                          >
                            {job.title.charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate font-medium text-foreground group-hover:text-primary">
                                {job.title}
                              </p>
                              {job.pinned && (
                                <span
                                  title="Pinned"
                                  className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-semibold text-primary"
                                >
                                  <svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                  </svg>
                                  Pinned
                                </span>
                              )}
                            </div>
                            <p className="truncate text-xs text-foreground/45">
                              {job.team} · {formatEmploymentType(job.employmentType)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          {PIPELINE_STAGES.map((stage) => (
                            <span
                              key={stage.key}
                              title={stage.label}
                              className={`grid h-7 w-7 place-content-center rounded-full text-[11px] font-semibold ${stage.color}`}
                            >
                              {job.stageCounts[stage.key]}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-foreground/60">
                        {formatShortDate(job.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 text-foreground/60">
                          <svg className="h-3.5 w-3.5 text-foreground/35" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {job.location || "—"}
                        </span>
                        <p className="mt-0.5 text-xs text-foreground/40">
                          {formatWorkType(job.workType)}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="grid h-6 w-6 place-content-center rounded-full bg-secondary text-[10px] font-bold text-primary">
                            {(job.recruiter || "U").charAt(0)}
                          </span>
                          <span className="text-foreground/70">
                            {job.recruiter || "Unassigned"}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            job.status === "published"
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                              : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                          }`}
                        >
                          {job.status === "published" ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <JobRowActions
                          job={job}
                          editHref={`/dashboard/jobs/${job.id}/edit`}
                          onTogglePin={() => void togglePin(job)}
                          onAnalytics={() => router.push(`/dashboard/jobs/${job.id}/analytics`)}
                          onCopyLink={() => void copyApplicationLink(job)}
                        />
                      </td>
                    </tr>
                  ))}

                {!isLoading && filteredJobs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center">
                      <p className="text-sm font-medium text-foreground/50">
                        No jobs found
                      </p>
                      <p className="mt-1 text-xs text-foreground/40">
                        {search || statusFilter !== "all"
                          ? "Try adjusting your search or filters."
                          : "Create your first job to get started."}
                      </p>
                      {!search && statusFilter === "all" && (
                        <button
                          type="button"
                          onClick={() => setShowPanel(true)}
                          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                        >
                          Create job
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <CreateJobPanel
        open={showPanel}
        onClose={() => setShowPanel(false)}
        onSubmit={handleCreateJob}
        isSubmitting={isCreating}
      />

      {toast && (
        <div className="animate-fade-up fixed bottom-6 right-6 z-50 rounded-lg border border-border bg-white px-4 py-3 text-sm font-medium text-foreground shadow-[0_8px_30px_-8px_rgba(15,23,42,0.15)]">
          {toast}
        </div>
      )}
    </>
  );
}
