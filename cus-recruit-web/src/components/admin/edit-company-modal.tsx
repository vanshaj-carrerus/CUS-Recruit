"use client";

import { FormEvent, useEffect, useState } from "react";

import { slugify } from "@/lib/slug";
import { btnPrimary, btnSecondary, inputClass, modalOverlay, modalPanel } from "@/lib/ui";

export interface EditCompanyFormData {
  name: string;
  slug: string;
}

interface EditCompanyModalProps {
  open: boolean;
  initialData: EditCompanyFormData;
  slugLocked: boolean;
  onClose: () => void;
  onSubmit: (data: EditCompanyFormData) => Promise<void>;
  isSubmitting: boolean;
}

const labelClass = "text-sm font-medium text-foreground/80";

export function EditCompanyModal({
  open,
  initialData,
  slugLocked,
  onClose,
  onSubmit,
  isSubmitting,
}: EditCompanyModalProps) {
  const [form, setForm] = useState<EditCompanyFormData>(initialData);
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initialData);
      setSlugTouched(false);
    }
  }, [open, initialData]);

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

  const update = <K extends keyof EditCompanyFormData>(
    key: K,
    value: EditCompanyFormData[K],
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "name" && !slugTouched && !slugLocked) {
        next.slug = slugify(value);
      }
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit(form);
  };

  if (!open) return null;

  return (
    <div className={`${modalOverlay} items-end sm:items-center`}>
      <div className={`${modalPanel} animate-scale-in max-w-md`}>
        <h3 className="text-lg font-semibold text-foreground">Edit company</h3>
        <p className="mt-1 text-sm text-foreground/55">
          Update the company name and career page URL slug.
        </p>

        <form onSubmit={(event) => void handleSubmit(event)} className="mt-5 space-y-4">
          <div>
            <label className={labelClass} htmlFor="edit-company-name">
              Company name
            </label>
            <input
              id="edit-company-name"
              type="text"
              required
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              className={`mt-1.5 ${inputClass}`}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="edit-company-slug">
              URL slug
            </label>
            <div className="mt-1.5 flex items-center gap-1">
              <span className="text-sm text-foreground/40">/careers/</span>
              <input
                id="edit-company-slug"
                type="text"
                required
                disabled={slugLocked}
                value={form.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  update("slug", event.target.value);
                }}
                className={`flex-1 ${inputClass} disabled:cursor-not-allowed disabled:bg-muted`}
              />
            </div>
            {slugLocked && (
              <p className="mt-1.5 text-xs text-foreground/45">
                The demo company slug cannot be changed.
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground/70 transition hover:bg-muted disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={btnPrimary}
            >
              {isSubmitting ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
