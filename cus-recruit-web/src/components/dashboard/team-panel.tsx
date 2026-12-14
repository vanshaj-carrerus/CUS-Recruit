"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { EditAccessModal } from "@/components/dashboard/edit-access-modal";
import {
  InviteEmployeeModal,
  type InviteEmployeeFormData,
} from "@/components/dashboard/invite-employee-modal";
import { SETTINGS_COLUMN, SettingsHeader } from "@/components/settings/settings-header";
import { useSession } from "@/hooks/use-session";
import { ALL_PERMISSIONS, PERMISSION_GROUPS, type Permission } from "@/lib/permissions";
import type { TeamMember } from "@/lib/types";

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

const CARD = "rounded-2xl border border-transparent bg-surface dark:border-border";
const LAVENDER = "bg-[#EEEAFD] text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]";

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
    <section className={SETTINGS_COLUMN}>
      <SettingsHeader />

      <div className={`${CARD} mt-5 flex flex-wrap items-start justify-between gap-4 px-5 py-5 sm:px-6`}>
        <div className="min-w-0">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-foreground/45">
            {companyName || "Your company"}
          </p>
          <h1 className="mt-1 text-[22px] font-bold tracking-[-0.02em] text-foreground">Team</h1>
          <p className="mt-1.5 text-[11.5px] text-foreground/55">
            Invite employees and control what they can manage — jobs, applications, offer letters, onboarding, and
            more.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-[#9365FF] px-4 text-[12px] font-medium text-white shadow-[0_8px_18px_-8px_rgba(147,101,255,0.8)] transition hover:bg-[#7f4dff]"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Invite employee
        </button>
      </div>

      {toast && (
        <div className="mt-4 rounded-xl bg-[#EEEAFD] px-4 py-2.5 text-[12.5px] leading-relaxed text-[#7C4DFF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
          {toast}
        </div>
      )}

      <div className="mt-4 space-y-3">
        {loading ? (
          [1, 2].map((row) => <div key={row} className="h-[86px] animate-pulse rounded-2xl bg-muted/60" />)
        ) : error ? (
          <div className={`${CARD} p-10 text-center`}>
            <p className="text-[13px] text-[#D93636] dark:text-[#F87171]">{error}</p>
            <button
              type="button"
              onClick={() => void loadTeam()}
              className="mt-3 text-[12.5px] font-medium text-[#9365FF] hover:underline"
            >
              Try again
            </button>
          </div>
        ) : team.length === 0 ? (
          <div className={`${CARD} p-12 text-center`}>
            <h2 className="text-[15px] font-semibold text-foreground">No team members yet</h2>
            <p className="mt-1 text-[12.5px] text-foreground/55">
              Invite your first employee to start collaborating on hiring.
            </p>
          </div>
        ) : (
          team.map((member) => {
            const full = member.permissions.length === ALL_PERMISSIONS.length;
            const groups = PERMISSION_GROUPS.filter((g) => member.permissions.includes(g.permission));
            return (
              <article
                key={member.id}
                className={`${CARD} flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="grid h-[34px] w-[34px] shrink-0 place-content-center rounded-full bg-[#EEEAFD] text-[11px] font-semibold text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
                    {getInitials(member.name)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-[12.5px] font-bold text-foreground">{member.name}</h2>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className={`rounded-full px-2 py-[2px] text-[9.5px] font-medium ${LAVENDER}`}>
                        {roleLabel(member.role)}
                      </span>
                      {member.invitePending && (
                        <span className="rounded-full bg-[#FFF6D9] px-2 py-[2px] text-[9.5px] font-medium text-[#A07400] dark:bg-amber-500/15 dark:text-amber-300">
                          Invite pending
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-[11px] text-foreground/50">{member.email}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {full ? (
                        <span className={`rounded-full px-2 py-[2px] text-[9.5px] font-medium ${LAVENDER}`}>
                          Full access
                        </span>
                      ) : groups.length === 0 ? (
                        <span className="rounded-full bg-muted px-2 py-[2px] text-[9.5px] font-medium text-foreground/55">
                          No access
                        </span>
                      ) : (
                        groups.map((g) => (
                          <span
                            key={g.key}
                            className="rounded-full bg-muted px-2 py-[2px] text-[9.5px] font-medium text-foreground/60"
                          >
                            {g.label}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {member.role === "employee" && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingMember(member)}
                      className="h-[30px] rounded-lg border border-border bg-surface px-3 text-[11.5px] font-medium text-foreground transition hover:bg-muted"
                    >
                      Edit access
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRemoveId(member.id)}
                      className="h-[30px] rounded-lg border border-border bg-surface px-3 text-[11.5px] font-medium text-[#E5484D] transition hover:bg-[#FDE6E6] dark:hover:bg-[#D93636]/15"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </article>
            );
          })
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
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setConfirmRemoveId(null)}
            className="absolute inset-0 bg-white/30 backdrop-blur-md dark:bg-black/40"
          />
          <div
            role="alertdialog"
            aria-modal="true"
            className="animate-scale-in relative w-full max-w-[340px] rounded-2xl border border-transparent bg-surface p-6 shadow-[0_24px_60px_-20px_rgba(17,24,39,0.35)] dark:border-border"
          >
            <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-foreground">Remove employee?</h2>
            <p className="mt-3 text-[13px] leading-[1.6] text-foreground/60">
              <span className="font-semibold text-foreground">{memberToRemove.name}</span> will lose access to your
              workspace immediately. This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmRemoveId(null)}
                className="h-8 rounded-lg bg-[#4A4A4A] px-4 text-[12px] font-medium text-white transition hover:bg-[#333]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removingId === memberToRemove.id}
                onClick={() => void removeMember(memberToRemove.id)}
                className="h-8 rounded-lg bg-[#9365FF] px-4 text-[12px] font-medium text-white transition hover:bg-[#7f4dff] disabled:opacity-60"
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
