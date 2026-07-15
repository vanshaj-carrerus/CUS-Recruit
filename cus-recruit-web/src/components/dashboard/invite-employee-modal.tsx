"use client";

import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { PermissionsSelector } from "@/components/dashboard/permissions-selector";
import type { Permission } from "@/lib/permissions";
import { btnPrimary, inputClass } from "@/lib/ui";

export interface InviteEmployeeFormData {
  name: string;
  email: string;
  permissions: Permission[];
}

interface InviteEmployeeModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: InviteEmployeeFormData) => Promise<void>;
  isSubmitting: boolean;
}

const emptyForm: InviteEmployeeFormData = {
  name: "",
  email: "",
  permissions: ["applications.manage"],
};

const labelClass = "text-sm font-medium text-foreground/75";

export function InviteEmployeeModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
}: InviteEmployeeModalProps) {
  const [form, setForm] = useState<InviteEmployeeFormData>(emptyForm);
  const [step, setStep] = useState<1 | 2>(1);
  const [mounted, setMounted] = useState(false);
  /** Blocks accidental submit when the Continue click swaps into the send button. */
  const [canSend, setCanSend] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setForm(emptyForm);
      setStep(1);
      setCanSend(false);
      return;
    }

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

  useEffect(() => {
    if (step !== 2) {
      setCanSend(false);
      return;
    }

    setCanSend(false);
    const timer = window.setTimeout(() => setCanSend(true), 400);
    return () => window.clearTimeout(timer);
  }, [step]);

  const sendInvite = async () => {
    if (isSubmitting || step !== 2 || !canSend) return;
    await onSubmit(form);
  };

  const handleFormSubmit = (event: FormEvent) => {
    // Never allow implicit Enter / autofill to send the invite.
    event.preventDefault();
  };

  const canContinue = form.name.trim().length > 0 && form.email.trim().length > 0;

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
          aria-labelledby="invite-modal-title"
          onClick={(e) => e.stopPropagation()}
          className="modal-panel animate-scale-in relative z-10 flex w-full max-w-[520px] flex-col overflow-hidden rounded-2xl"
        >
          <div className="shrink-0 border-b border-border/70 bg-gradient-to-r from-secondary/50 to-surface px-6 py-5">
            <div className="mb-4 flex items-center gap-2">
              {[1, 2].map((s) => (
                <div key={s} className="flex flex-1 items-center gap-2">
                  <span
                    className={`grid h-6 w-6 place-content-center rounded-full text-[11px] font-bold transition-colors ${
                      step >= s
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground/35"
                    }`}
                  >
                    {s}
                  </span>
                  {s < 2 && (
                    <span
                      className={`h-0.5 flex-1 rounded-full transition-colors ${
                        step > s ? "bg-primary" : "bg-border"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>

            {step === 1 ? (
              <>
                <h2
                  id="invite-modal-title"
                  className="text-lg font-semibold tracking-tight text-foreground"
                >
                  Invite employee
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-foreground/50">
                  Enter their details. We&apos;ll email them a secure link to join your workspace.
                </p>
              </>
            ) : (
              <>
                <h2
                  id="invite-modal-title"
                  className="text-lg font-semibold tracking-tight text-foreground"
                >
                  Access permissions
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-foreground/50">
                  Choose what{" "}
                  <span className="font-medium text-foreground/70">
                    {form.name || form.email}
                  </span>{" "}
                  can manage. Leave everything off for no access.
                </p>
              </>
            )}
          </div>

          <form onSubmit={handleFormSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="max-h-[min(60vh,520px)] flex-1 overflow-y-auto px-6 py-5">
              {step === 1 ? (
                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>Full name</label>
                    <input
                      className={`${inputClass} mt-2`}
                      value={form.name}
                      onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Alex Johnson"
                      autoFocus
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Work email</label>
                    <input
                      type="email"
                      className={`${inputClass} mt-2`}
                      value={form.email}
                      onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="alex@company.com"
                      required
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (canContinue) setStep(2);
                        }
                      }}
                    />
                  </div>
                </div>
              ) : (
                <PermissionsSelector
                  value={form.permissions}
                  onChange={(permissions) =>
                    setForm((prev) => ({ ...prev, permissions }))
                  }
                  allowEmpty
                />
              )}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/70 bg-surface px-6 py-4">
              {step === 1 ? (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl px-4 py-2.5 text-sm font-medium text-foreground/55 transition hover:bg-muted hover:text-foreground"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!canContinue}
                    onClick={() => setStep(2)}
                    className={btnPrimary}
                  >
                    Continue
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-xl px-4 py-2.5 text-sm font-medium text-foreground/55 transition hover:bg-muted hover:text-foreground"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting || !canSend}
                    onClick={() => void sendInvite()}
                    className={btnPrimary}
                  >
                    {isSubmitting ? "Sending invite…" : "Send invitation"}
                  </button>
                </>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body,
  );
}
