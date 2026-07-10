"use client";

import { useEffect, useState } from "react";

import { PermissionsSelector } from "@/components/dashboard/permissions-selector";
import type { Permission } from "@/lib/permissions";
import { btnPrimary, btnSecondary } from "@/lib/ui";

interface EditAccessModalProps {
  open: boolean;
  memberName: string;
  memberEmail: string;
  initialPermissions: Permission[];
  onClose: () => void;
  onSave: (permissions: Permission[]) => Promise<void>;
  isSaving: boolean;
}

export function EditAccessModal({
  open,
  memberName,
  memberEmail,
  initialPermissions,
  onClose,
  onSave,
  isSaving,
}: EditAccessModalProps) {
  const [permissions, setPermissions] = useState<Permission[]>(initialPermissions);

  useEffect(() => {
    if (open) {
      setPermissions(initialPermissions);
    }
  }, [open, initialPermissions]);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/25 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-access-title"
        className="animate-fade-up relative flex max-h-[min(90vh,720px)] w-full max-w-[480px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-white shadow-[0_32px_64px_-24px_rgba(15,23,42,0.28)]"
      >
        <div className="shrink-0 border-b border-border/80 px-6 py-5">
          <h2 id="edit-access-title" className="text-lg font-semibold tracking-tight text-foreground">
            Access permissions
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-foreground/50">
            Update what <span className="font-medium text-foreground/70">{memberName}</span> can
            manage in your workspace.
          </p>
          <p className="mt-1 text-xs text-foreground/40">{memberEmail}</p>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <PermissionsSelector
            value={permissions}
            onChange={setPermissions}
          />
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/80 bg-muted/20 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-foreground/55 transition hover:bg-muted hover:text-foreground"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSaving || permissions.length === 0}
            onClick={() => void onSave(permissions)}
            className={btnPrimary}
          >
            {isSaving ? "Saving…" : "Save access"}
          </button>
        </div>
      </div>
    </div>
  );
}
