"use client";

import { FormEvent, useEffect, useState } from "react";

import { slugify } from "@/lib/slug";
import { btnPrimary, btnSecondary, inputClass, modalOverlay, modalPanel } from "@/lib/ui";

export interface InviteCompanyFormData {
  companyName: string;
  slug: string;
  adminName: string;
  adminEmail: string;
}

interface InviteCompanyModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: InviteCompanyFormData) => Promise<void>;
  isSubmitting: boolean;
}

const emptyForm: InviteCompanyFormData = {
  companyName: "",
  slug: "",
  adminName: "",
  adminEmail: "",
};

const labelClass = "text-sm font-medium text-foreground/80";

export function InviteCompanyModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
}: InviteCompanyModalProps) {
  const [form, setForm] = useState<InviteCompanyFormData>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    if (!open) {
      setForm(emptyForm);
      setSlugTouched(false);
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

  const update = <K extends keyof InviteCompanyFormData>(
    key: K,
    value: InviteCompanyFormData[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleCompanyNameChange = (value: string) => {
    update("companyName", value);
    if (!slugTouched) {
      update("slug", slugify(value));
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit(form);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px] transition-opacity"
      />

      <div className="modal-panel animate-scale-in relative w-full max-w-lg overflow-hidden rounded-2xl">
        <div className="border-b border-border/60 bg-gradient-to-r from-secondary/60 to-surface px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            New invitation
          </p>
          <h2 className="mt-1 text-xl font-semibold text-foreground">
            Invite a company
          </h2>
          <p className="mt-1 text-sm text-foreground/55">
            We&apos;ll create their workspace and email them a secure link to set their password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label className={labelClass}>Company name</label>
            <input
              className={`${inputClass} mt-1.5`}
              value={form.companyName}
              onChange={(e) => handleCompanyNameChange(e.target.value)}
              placeholder="Acme Corp"
              required
            />
          </div>

          <div>
            <label className={labelClass}>Career page URL slug</label>
            <div className="mt-1.5 flex overflow-hidden rounded-lg border border-border bg-muted/40 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
              <span className="flex items-center px-3 text-sm text-foreground/45">
                /careers/
              </span>
              <input
                className="w-full bg-white px-3 py-2.5 text-sm text-foreground outline-none"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  update("slug", slugify(e.target.value));
                }}
                placeholder="acme-corp"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Admin name</label>
              <input
                className={`${inputClass} mt-1.5`}
                value={form.adminName}
                onChange={(e) => update("adminName", e.target.value)}
                placeholder="Jane Smith"
                required
              />
            </div>
            <div>
              <label className={labelClass}>Admin email</label>
              <input
                type="email"
                className={`${inputClass} mt-1.5`}
                value={form.adminEmail}
                onChange={(e) => update("adminEmail", e.target.value)}
                placeholder="jane@acme.com"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-foreground/60 transition hover:bg-muted hover:text-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={btnPrimary}
            >
              {isSubmitting ? "Sending invite…" : "Send invitation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
