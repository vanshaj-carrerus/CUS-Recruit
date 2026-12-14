"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import {
  EditCompanyModal,
  type EditCompanyFormData,
} from "@/components/admin/edit-company-modal";
import { DEFAULT_TENANT_SLUG } from "@/lib/constants";
import type {
  CompanyDetailStats,
  CompanyJobSummary,
  CompanyMemberSummary,
  CompanyWithAdmin,
} from "@/lib/types";

interface CompanyDetailPanelProps {
  companyId: string;
}

type CompanyDetailData = {
  company: CompanyWithAdmin & { deactivatedAt: Date | null }; 
  stats: CompanyDetailStats;
  members: CompanyMemberSummary[];
  jobs: CompanyJobSummary[];
};

function getInitials(name: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function roleLabel(role: CompanyMemberSummary["role"]) {
  if (role === "tenant_admin") return "Company admin";
  return "Employee";
}

function CompanyStatusBadge({ status }: { status: CompanyWithAdmin["status"] }) {
  if (status === "deactivated") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        Deactivated
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Active
    </span>
  );
}

function JobStatusBadge({ status }: { status: CompanyJobSummary["status"] }) {
  if (status === "published") {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        Published
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground/55">
      Draft
    </span>
  );
}

export function CompanyDetailPanel({ companyId }: CompanyDetailPanelProps) {
  const [data, setData] = useState<CompanyDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadCompany = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/companies/${companyId}`);
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to load company.");
      }

      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load company.");
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    void loadCompany();
  }, [loadCompany]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleEdit = async (form: EditCompanyFormData) => {
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/companies/${companyId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          slug: form.slug.trim(),
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to update company.");
      }

      setData(payload);
      setEditOpen(false);
      setToast(payload.message);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to update company.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-xl bg-muted" />
        <div className="grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="surface-card rounded-xl p-10 text-center">
        <p className="text-sm text-red-600">{error ?? "Company not found."}</p>
        <Link
          href="/admin"
          className="mt-4 inline-flex text-sm font-medium text-primary hover:underline"
        >
          Back to companies
        </Link>
      </div>
    );
  }

  const { company, stats, members, jobs } = data;

  return (
    <div className="space-y-8">
      <div className="animate-fade-up flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition hover:text-primary/80"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            All companies
          </Link>

          <div className="mt-4 flex items-center gap-4">
            <span className="grid h-14 w-14 place-content-center rounded-xl bg-secondary text-lg font-bold text-primary">
              {getInitials(company.name)}
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8942e]">
                Company details
              </p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground">
                {company.name}
              </h1>
              <p className="mt-1 text-sm text-foreground/50">/{company.slug}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {company.status === "active" && (
            <Link
              href={`/careers/${company.slug}`}
              target="_blank"
              className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground/70 transition hover:bg-muted"
            >
              View career page
            </Link>
          )}
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90"
          >
            Edit details
          </button>
        </div>
      </div>

      {toast && (
        <div className="animate-fade-up rounded-xl border border-primary/20 bg-secondary px-4 py-3 text-sm text-primary">
          {toast}
        </div>
      )}

      <div className="animate-fade-up-delay grid gap-4 sm:grid-cols-4">
        {[
          { label: "Members", value: stats.memberCount, accent: "bg-primary" },
          { label: "Jobs", value: stats.jobCount, accent: "bg-emerald-500" },
          {
            label: "Applications",
            value: stats.applicationCount,
            accent: "bg-amber-500",
          },
          {
            label: "Pending invites",
            value: stats.pendingInvites,
            accent: "bg-secondary",
          },
        ].map((stat) => (
          <article
            key={stat.label}
            className="surface-card group rounded-xl p-5 transition hover:-translate-y-0.5"
          >
            <div className={`mb-4 h-1 w-8 rounded-full ${stat.accent}`} />
            <p className="text-3xl font-semibold tracking-tight text-foreground">
              {stat.value}
            </p>
            <p className="mt-1 text-sm text-foreground/50">{stat.label}</p>
          </article>
        ))}
      </div>

      <div className="animate-fade-up-delay surface-card rounded-xl p-6">
        <h2 className="text-sm font-semibold text-foreground">Overview</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-foreground/45">
              Status
            </dt>
            <dd className="mt-1.5">
              <CompanyStatusBadge status={company.status} />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-foreground/45">
              Joined
            </dt>
            <dd className="mt-1.5 text-sm text-foreground">
              {new Date(company.createdAt).toLocaleDateString()}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-foreground/45">
              Published jobs
            </dt>
            <dd className="mt-1.5 text-sm text-foreground">
              {stats.publishedJobCount} of {stats.jobCount}
            </dd>
          </div>
          {company.deactivatedAt && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-foreground/45">
                Deactivated
              </dt>
              <dd className="mt-1.5 text-sm text-foreground">
                {new Date(company.deactivatedAt).toLocaleDateString()}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-foreground/45">
              Company admin
            </dt>
            <dd className="mt-1.5">
              {company.adminEmail ? (
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {company.adminName}
                  </p>
                  <p className="text-xs text-foreground/45">{company.adminEmail}</p>
                  {company.invitePending && (
                    <p className="mt-1 text-xs font-medium text-amber-700">
                      Invite pending
                    </p>
                  )}
                </div>
              ) : (
                <span className="text-sm text-foreground/40">No admin assigned</span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      <div className="animate-fade-up-delay surface-card overflow-hidden rounded-xl">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">Members</h2>
          <p className="mt-0.5 text-xs text-foreground/45">
            Team members and admins in this company workspace.
          </p>
        </div>

        {members.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-foreground/45">
            No team members yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-muted/50 text-xs font-semibold uppercase tracking-wide text-foreground/45">
                <tr>
                  <th className="px-5 py-3">Member</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id} className="border-t border-border">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-8 w-8 place-content-center rounded-lg bg-secondary text-xs font-bold text-primary">
                          {getInitials(member.name)}
                        </span>
                        <div>
                          <p className="font-medium text-foreground">{member.name}</p>
                          <p className="text-xs text-foreground/45">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-foreground/70">
                      {roleLabel(member.role)}
                    </td>
                    <td className="px-5 py-4">
                      {member.invitePending ? (
                        <span className="text-xs font-medium text-amber-700">
                          Invite pending
                        </span>
                      ) : member.status === "active" ? (
                        <span className="text-xs font-medium text-emerald-700">Active</span>
                      ) : (
                        <span className="text-xs font-medium text-foreground/45">
                          {member.status}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-foreground/50">
                      {new Date(member.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="animate-fade-up-delay surface-card overflow-hidden rounded-xl">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">Jobs</h2>
          <p className="mt-0.5 text-xs text-foreground/45">
            All job postings created by this company.
          </p>
        </div>

        {jobs.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-foreground/45">
            No jobs posted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-muted/50 text-xs font-semibold uppercase tracking-wide text-foreground/45">
                <tr>
                  <th className="px-5 py-3">Job</th>
                  <th className="px-5 py-3">Team</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Applications</th>
                  <th className="px-5 py-3">Created</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id} className="border-t border-border">
                    <td className="px-5 py-4">
                      <p className="font-medium text-foreground">{job.title}</p>
                      <p className="text-xs text-foreground/45">/{job.slug}</p>
                    </td>
                    <td className="px-5 py-4 text-foreground/70">
                      {job.team || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <JobStatusBadge status={job.status} />
                    </td>
                    <td className="px-5 py-4 text-foreground/70">
                      {job.applicationCount}
                    </td>
                    <td className="px-5 py-4 text-foreground/50">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <EditCompanyModal
        open={editOpen}
        initialData={{ name: company.name, slug: company.slug }}
        slugLocked={company.slug === DEFAULT_TENANT_SLUG}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEdit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
