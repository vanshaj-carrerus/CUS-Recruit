"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import {
  InviteCompanyModal,
  type InviteCompanyFormData,
} from "@/components/admin/invite-company-modal";
import { PageHeader } from "@/components/ui/page-header";
import type { CompanyWithAdmin } from "@/lib/types";
import { btnPrimary, btnSecondary, inputClass, modalOverlay, modalPanel } from "@/lib/ui";

interface AdminStats {
  totalCompanies: number;
  activeCompanies: number;
  deactivatedCompanies: number;
  pendingInvites: number;
}

type ConfirmAction =
  | { type: "deactivate"; company: CompanyWithAdmin }
  | { type: "reactivate"; company: CompanyWithAdmin }
  | { type: "delete"; company: CompanyWithAdmin };

function getInitials(name: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function CompanyStatusBadge({ status }: { status: CompanyWithAdmin["status"] }) {
  if (status === "deactivated") {
    return (
      <span className="badge badge-danger">
        <span className="badge-dot" />
        Deactivated
      </span>
    );
  }

  return (
    <span className="badge badge-success">
      <span className="badge-dot" />
      Active
    </span>
  );
}

function AdminStatusBadge({
  adminStatus,
  invitePending,
}: {
  adminStatus: CompanyWithAdmin["adminStatus"];
  invitePending: boolean;
}) {
  if (adminStatus === "active") {
    return (
      <span className="text-xs font-medium text-foreground/60">
        Admin active
      </span>
    );
  }

  if (invitePending || adminStatus === "invited") {
    return (
      <span className="text-xs font-medium text-amber-700">
        Invite pending
      </span>
    );
  }

  return (
    <span className="text-xs font-medium text-foreground/40">
      No admin
    </span>
  );
}

function CompanyActionModal({
  action,
  confirmName,
  onConfirmNameChange,
  loading,
  onClose,
  onConfirm,
}: {
  action: ConfirmAction;
  confirmName: string;
  onConfirmNameChange: (value: string) => void;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const { company } = action;

  const title =
    action.type === "delete"
      ? "Delete company permanently"
      : action.type === "deactivate"
        ? "Deactivate company"
        : "Reactivate company";

  const description =
    action.type === "delete"
      ? `This will permanently delete ${company.name}, including all jobs, candidates, team members, and invites. This cannot be undone.`
      : action.type === "deactivate"
        ? `${company.name} will be blocked from signing in, posting jobs, and receiving applications. Their career page will be hidden. You can reactivate them later.`
        : `${company.name} will regain access to their dashboard and public career page.`;

  const confirmLabel =
    action.type === "delete"
      ? "Delete permanently"
      : action.type === "deactivate"
        ? "Deactivate"
        : "Reactivate";

  const confirmClass =
    action.type === "delete"
      ? "bg-red-600 hover:bg-red-700"
      : action.type === "deactivate"
        ? "bg-amber-600 hover:bg-amber-700"
        : "bg-primary hover:bg-primary/90";

  const canConfirm =
    action.type === "delete" ? confirmName.trim() === company.name : true;

  return (
    <div className={modalOverlay}>
      <div className={`${modalPanel} animate-scale-in max-w-md`}>
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-foreground/60">
          {description}
        </p>

        {action.type === "delete" && (
          <div className="mt-4">
            <label className="text-sm font-medium text-foreground/80">
              Type <strong>{company.name}</strong> to confirm
            </label>
            <input
              type="text"
              value={confirmName}
              onChange={(event) => onConfirmNameChange(event.target.value)}
              className={`${inputClass} mt-1.5`}
              placeholder={company.name}
            />
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className={btnSecondary}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading || !canConfirm}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 ${confirmClass}`}
          >
            {loading ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CompaniesPanel() {
  const router = useRouter();
  const [companies, setCompanies] = useState<CompanyWithAdmin[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    totalCompanies: 0,
    activeCompanies: 0,
    deactivatedCompanies: 0,
    pendingInvites: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/companies");
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to load companies.");
      }

      setCompanies(payload.companies);
      setStats(payload.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load companies.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCompanies();
  }, [loadCompanies]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleInvite = async (data: InviteCompanyFormData) => {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/companies/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to send invitation.");
      }

      setInviteOpen(false);
      setToast(
        payload.inviteUrl
          ? `${payload.message} Link: ${payload.inviteUrl}`
          : payload.message,
      );
      await loadCompanies();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to send invitation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeConfirmAction = () => {
    setConfirmAction(null);
    setDeleteConfirmName("");
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    setActionLoading(true);

    try {
      if (confirmAction.type === "delete") {
        const response = await fetch(
          `/api/admin/companies/${confirmAction.company.id}`,
          {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ confirmName: deleteConfirmName.trim() }),
          },
        );

        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.message ?? "Failed to delete company.");
        }

        setToast(payload.message);
      } else {
        const response = await fetch(
          `/api/admin/companies/${confirmAction.company.id}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: confirmAction.type }),
          },
        );

        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.message ?? "Failed to update company.");
        }

        setToast(payload.message);
      }

      closeConfirmAction();
      await loadCompanies();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Platform administration"
        title="Companies"
        description="Invite organizations to CUS Recruit. Each company gets a dedicated workspace, career page, and admin account."
        action={
          <button type="button" onClick={() => setInviteOpen(true)} className={`${btnPrimary} px-5 py-3`}>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Invite company
          </button>
        }
      />

      <div className="animate-fade-up-delay grid gap-4 sm:grid-cols-4">
        {[
          {
            label: "Total companies",
            value: stats.totalCompanies,
            accent: "bg-primary",
          },
          {
            label: "Active companies",
            value: stats.activeCompanies,
            accent: "bg-emerald-500",
          },
          {
            label: "Deactivated",
            value: stats.deactivatedCompanies,
            accent: "bg-red-500",
          },
          {
            label: "Pending invites",
            value: stats.pendingInvites,
            accent: "bg-amber-500",
          },
        ].map((stat) => (
          <article
            key={stat.label}
            className="surface-card group rounded-xl p-5 transition hover:-translate-y-0.5"
          >
            <div className={`mb-4 h-1 w-8 rounded-full ${stat.accent}`} />
            <p className="text-3xl font-semibold tracking-tight text-foreground">
              {loading ? "—" : stat.value}
            </p>
            <p className="mt-1 text-sm text-foreground/50">{stat.label}</p>
          </article>
        ))}
      </div>

      {toast && (
        <div className="animate-fade-up rounded-xl border border-primary/20 bg-secondary px-4 py-3 text-sm text-primary">
          {toast}
        </div>
      )}

      <div className="animate-fade-up-delay surface-card overflow-hidden rounded-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">All companies</h2>
          <button
            type="button"
            onClick={() => void loadCompanies()}
            className="text-sm font-medium text-primary transition hover:text-primary/80"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-16 animate-pulse rounded-lg bg-muted"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-red-600">{error}</div>
        ) : companies.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <div className="grid h-14 w-14 place-content-center rounded-2xl bg-secondary text-primary">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <p className="text-base font-semibold text-foreground">No companies yet</p>
            <p className="max-w-sm text-sm text-foreground/50">
              Invite your first company to get them started on CUS Recruit.
            </p>
            <button
              type="button"
              onClick={() => setInviteOpen(true)}
              className="mt-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white"
            >
              Invite company
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-muted/50 text-xs font-semibold uppercase tracking-wide text-foreground/45">
                <tr>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Admin</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Career page</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((company) => (
                  <tr
                    key={company.id}
                    onClick={() => router.push(`/admin/companies/${company.id}`)}
                    className="cursor-pointer border-t border-border transition hover:bg-muted/30"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 place-content-center rounded-lg bg-secondary text-xs font-bold text-primary">
                          {getInitials(company.name)}
                        </span>
                        <div>
                          <p className="font-semibold text-foreground">{company.name}</p>
                          <p className="text-xs text-foreground/45">/{company.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {company.adminEmail ? (
                        <div>
                          <p className="font-medium text-foreground">{company.adminName}</p>
                          <p className="text-xs text-foreground/45">{company.adminEmail}</p>
                          <AdminStatusBadge
                            adminStatus={company.adminStatus}
                            invitePending={company.invitePending}
                          />
                        </div>
                      ) : (
                        <span className="text-foreground/40">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <CompanyStatusBadge status={company.status} />
                    </td>
                    <td className="px-5 py-4">
                      {company.status === "active" ? (
                        <Link
                          href={`/careers/${company.slug}`}
                          target="_blank"
                          onClick={(event) => event.stopPropagation()}
                          className="font-medium text-primary hover:underline"
                        >
                          View page
                        </Link>
                      ) : (
                        <span className="text-foreground/40">Unavailable</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-foreground/50">
                      {new Date(company.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <div
                        className="flex flex-wrap gap-2"
                        onClick={(event) => event.stopPropagation()}
                      >
                        {company.status === "active" ? (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({ type: "deactivate", company })
                            }
                            className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({ type: "reactivate", company })
                            }
                            className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                          >
                            Reactivate
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({ type: "delete", company })
                          }
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <InviteCompanyModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onSubmit={handleInvite}
        isSubmitting={isSubmitting}
      />

      {confirmAction && (
        <CompanyActionModal
          action={confirmAction}
          confirmName={deleteConfirmName}
          onConfirmNameChange={setDeleteConfirmName}
          loading={actionLoading}
          onClose={closeConfirmAction}
          onConfirm={() => void handleConfirmAction()}
        />
      )}
    </div>
  );
}
