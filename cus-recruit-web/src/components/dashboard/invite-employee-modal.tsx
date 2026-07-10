"use client";

import { FormEvent, useEffect, useState } from "react";

import { PermissionsSelector } from "@/components/dashboard/permissions-selector";
import type { Permission } from "@/lib/permissions";
import { btnPrimary, btnSecondary, inputClass, modalOverlay, modalPanel } from "@/lib/ui";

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

  useEffect(() => {
    if (!open) {
      setForm(emptyForm);
      setStep(1);
      return;
    }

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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit(form);
  };

  const canContinue = form.name.trim().length > 0 && form.email.trim().length > 0;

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
        aria-labelledby="invite-modal-title"
        className="modal-panel animate-scale-in relative flex max-h-[min(90vh,720px)] w-full max-w-[480px] flex-col overflow-hidden rounded-2xl"
      >
        <div className="shrink-0 border-b border-border/80 px-6 py-5">
          <div className="mb-4 flex items-center gap-2">
            {[1, 2].map((s) => (
              <div key={s} className="flex flex-1 items-center gap-2">
                <span
                  className={`grid h-6 w-6 place-content-center rounded-full text-[11px] font-bold transition-colors ${
                    step >= s
                      ? "bg-primary text-white"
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
              <h2 id="invite-modal-title" className="text-lg font-semibold tracking-tight text-foreground">
                Invite employee
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-foreground/50">
                Enter their details. We&apos;ll email them a secure link to join your workspace.
              </p>
            </>
          ) : (
            <>
              <h2 id="invite-modal-title" className="text-lg font-semibold tracking-tight text-foreground">
                Access permissions
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-foreground/50">
                Choose what <span className="font-medium text-foreground/70">{form.name}</span> can
                manage. They only get access to what you enable here.
              </p>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-6 py-5">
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
                  />
                </div>
              </div>
            ) : (
              <PermissionsSelector
                value={form.permissions}
                onChange={(permissions) =>
                  setForm((prev) => ({ ...prev, permissions }))
                }
              />
            )}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/80 bg-muted/20 px-6 py-4">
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
                  type="submit"
                  disabled={isSubmitting || form.permissions.length === 0}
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
  );
}
