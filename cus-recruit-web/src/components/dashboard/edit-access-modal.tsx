"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { PermissionsSelector } from "@/components/dashboard/permissions-selector";
import type { Permission } from "@/lib/permissions";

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
          className="fixed inset-0 bg-white/30 backdrop-blur-md dark:bg-black/50"
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-access-title"
          onClick={(e) => e.stopPropagation()}
          className="animate-scale-in relative z-10 w-full max-w-[440px] rounded-2xl border border-transparent bg-surface px-6 pb-6 pt-6 shadow-[0_32px_80px_-24px_rgba(17,24,39,0.35)] dark:border-border"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 grid h-7 w-7 place-content-center rounded-full text-foreground/50 transition hover:bg-muted hover:text-foreground"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <h2 id="edit-access-title" className="pr-8 text-[18px] font-bold tracking-[-0.01em] text-foreground">
            Access permissions
          </h2>
          <p className="mt-1.5 pr-8 text-[12px] leading-[1.55] text-foreground/60" title={memberName}>
            Update what <span className="font-medium text-foreground/80">{memberEmail}</span> can manage in your
            workspace.
          </p>

          <div className="mt-6">
            <PermissionsSelector value={permissions} onChange={setPermissions} allowEmpty />
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-[32px] rounded-lg border border-border bg-surface px-4 text-[12px] font-medium text-foreground transition hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void onSave(permissions)}
              className="h-[32px] rounded-lg bg-[#9365FF] px-4 text-[12px] font-medium text-white transition hover:bg-[#7f4dff] disabled:opacity-60"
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
