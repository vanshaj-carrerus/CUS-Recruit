"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { PermissionsSelector } from "@/components/dashboard/permissions-selector";
import type { Permission } from "@/lib/permissions";
import { btnPrimary } from "@/lib/ui";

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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain">
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="modal-overlay fixed inset-0"
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-access-title"
          onClick={(e) => e.stopPropagation()}
          className="modal-panel animate-scale-in relative z-10 flex w-full max-w-[520px] flex-col overflow-hidden rounded-2xl"
        >
          <div className="shrink-0 border-b border-border/70 bg-gradient-to-r from-secondary/50 to-surface px-6 py-5">
            <h2
              id="edit-access-title"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              Access permissions
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-foreground/50">
              Update what{" "}
              <span className="font-medium text-foreground/70">{memberName}</span> can
              manage in your workspace.
            </p>
            <p className="mt-1 text-xs text-foreground/40">{memberEmail}</p>
          </div>

          <div className="max-h-[min(60vh,520px)] flex-1 overflow-y-auto px-6 py-5">
            <PermissionsSelector
              value={permissions}
              onChange={setPermissions}
              allowEmpty
            />
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/70 bg-surface px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-foreground/55 transition hover:bg-muted hover:text-foreground"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void onSave(permissions)}
              className={btnPrimary}
            >
              {isSaving ? "Saving…" : "Save access"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
