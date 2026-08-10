"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { EditAccessModal } from "@/components/dashboard/edit-access-modal";
import {
  InviteEmployeeModal,
  type InviteEmployeeFormData,
} from "@/components/dashboard/invite-employee-modal";
import { PageHeader } from "@/components/ui/page-header";
import { useSession } from "@/hooks/use-session";
import { ALL_PERMISSIONS, PERMISSION_GROUPS, type Permission } from "@/lib/permissions";
import type { TeamMember } from "@/lib/types";
import { btnPrimary, btnSecondary } from "@/lib/ui";

function roleLabel(role: TeamMember["role"]) {
  if (role === "tenant_admin") return "Company admin";
  return "Employee";
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function permissionSummary(permissions: Permission[]) {
  if (permissions.length === ALL_PERMISSIONS.length) return "Full access";
  if (permissions.length === 0) return "No access";
  return PERMISSION_GROUPS.filter((group) =>
    permissions.includes(group.permission),
  )
    .map((group) => group.label)
    .join(" · ");
}

function PermissionBadges({ permissions }: { permissions: Permission[] }) {
  if (permissions.length === ALL_PERMISSIONS.length) {
    return (
      <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
        Full access
      </span>
    );
  }

  const activeGroups = PERMISSION_GROUPS.filter((group) =>
    permissions.includes(group.permission),
  );

  if (activeGroups.length === 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground/45">
        No access
      </span>
    );
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {activeGroups.map((group) => (
        <span
          key={group.key}
          className="inline-flex items-center rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-foreground/60"
        >
          {group.label}
        </span>
      ))}
    </div>
  );
}

export function TeamPanel() {
  const router = useRouter();
  const { hasPermission, loading: sessionLoading } = useSession();
  const canManageTeam = hasPermission("team.manage");

  const [team, setTeam] = useState<TeamMember[]>([]);
  const [companyName, setCompanyName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const loadTeam = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/team");
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to load team.");
      }

      setTeam(payload.team);
      setCompanyName(payload.companyName);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load team.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionLoading && !canManageTeam) {
      router.replace("/dashboard");
    }
  }, [sessionLoading, canManageTeam, router]);

  useEffect(() => {
    if (!canManageTeam) return;
    void loadTeam();
  }, [canManageTeam, loadTeam]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleInvite = async (data: InviteEmployeeFormData) => {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to invite employee.");
      }

      setInviteOpen(false);
      setToast(
        payload.inviteUrl
          ? `${payload.message} Link: ${payload.inviteUrl}`
          : payload.message,
      );
      await loadTeam();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to invite employee.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const savePermissions = async (memberId: string, permissions: Permission[]) => {
    setSavingId(memberId);

    try {
      const response = await fetch(`/api/team/${memberId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissions }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to update permissions.");
      }

      setEditingMember(null);
      setToast("Permissions updated.");
      await loadTeam();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to update permissions.");
    } finally {
      setSavingId(null);
    }
  };

  const removeMember = async (memberId: string) => {
    setRemovingId(memberId);

    try {
      const response = await fetch(`/api/team/${memberId}`, { method: "DELETE" });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to remove employee.");
      }

      setConfirmRemoveId(null);
      setToast("Employee removed.");
      await loadTeam();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to remove employee.");
    } finally {
      setRemovingId(null);
    }
  };

  const memberToRemove = team.find((m) => m.id === confirmRemoveId);

  if (sessionLoading || !canManageTeam) {
    return null;
  }

  return (
    <section className="animate-fade-up space-y-8">
      <PageHeader
        eyebrow={companyName || "Your company"}
        title="Team"
        description="Invite employees and control what they can manage — jobs, applications, offer letters, onboarding, and more."
        action={
          <button type="button" onClick={() => setInviteOpen(true)} className={`${btnPrimary} px-5 py-3`}>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Invite employee
          </button>
        }
      />

      {toast && (
        <div className="flex items-start gap-3 rounded-xl border border-primary/15 bg-secondary/80 px-4 py-3.5 text-sm text-primary shadow-[inset_0_0_0_1px_rgba(79,70,229,0.06)]">
          <svg className="mt-0.5 h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="leading-relaxed">{toast}</span>
        </div>
      )}

      <div className="surface-elevated overflow-hidden rounded-2xl border border-border/80">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2].map((row) => (
              <div key={row} className="h-24 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadTeam()}
              className="mt-3 text-sm font-medium text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        ) : team.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto grid h-12 w-12 place-content-center rounded-2xl bg-secondary text-primary">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h2 className="mt-4 text-base font-semibold text-foreground">No team members yet</h2>
            <p className="mt-1 text-sm text-foreground/50">
              Invite your first employee to start collaborating on hiring.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border/80">
            {team.map((member) => (
              <article key={member.id} className="group p-5 transition-colors hover:bg-muted/20 sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-content-center rounded-xl bg-linear-to-br from-secondary to-secondary/50 text-xs font-bold text-primary ring-1 ring-primary/10">
                      {getInitials(member.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-foreground">{member.name}</h2>
                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-foreground/55">
                          {roleLabel(member.role)}
                        </span>
                        {member.invitePending && (
                          <span className="rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                            Invite pending
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-foreground/45">{member.email}</p>
                      <div className="mt-3">
                        <PermissionBadges permissions={member.permissions} />
                      </div>
                      <p className="mt-2 text-xs text-foreground/40 lg:hidden">
                        {permissionSummary(member.permissions)}
                      </p>
                    </div>
                  </div>

                  {member.role === "employee" && (
                    <div className="flex shrink-0 flex-wrap gap-2 lg:opacity-90 lg:transition-opacity lg:group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => setEditingMember(member)}
                        className="rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground/70 transition hover:border-primary/25 hover:bg-secondary/40 hover:text-foreground"
                      >
                        Edit access
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveId(member.id)}
                        className="rounded-xl border border-destructive/25 bg-surface px-3.5 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/5"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <InviteEmployeeModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onSubmit={handleInvite}
        isSubmitting={isSubmitting}
      />

      {editingMember && (
        <EditAccessModal
          open
          memberName={editingMember.name}
          memberEmail={editingMember.email}
          initialPermissions={editingMember.permissions}
          onClose={() => setEditingMember(null)}
          onSave={(permissions) => savePermissions(editingMember.id, permissions)}
          isSaving={savingId === editingMember.id}
        />
      )}

      {memberToRemove && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setConfirmRemoveId(null)}
            className="absolute inset-0 bg-transparent backdrop-blur-md"
          />
          <div className="animate-fade-up relative w-full max-w-sm overflow-hidden rounded-2xl border border-border/80 bg-surface p-6 shadow-[0_32px_64px_-24px_rgba(var(--shadow-color),0.28)]">
            <h2 className="text-lg font-semibold text-foreground">Remove employee?</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/55">
              <span className="font-medium text-foreground/75">{memberToRemove.name}</span> will
              lose access to your workspace immediately. This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmRemoveId(null)}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-foreground/55 transition hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removingId === memberToRemove.id}
                onClick={() => void removeMember(memberToRemove.id)}
                className="rounded-xl bg-destructive px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {removingId === memberToRemove.id ? "Removing…" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
