"use client";

import { useEffect, useMemo, useState } from "react";

import { BuilderModalShell } from "@/components/career-site/builder/builder-modal-shell";
import {
  PAGE_TEMPLATES,
  findExistingUniquePage,
  type PageTemplateId,
} from "@/lib/career-site/templates";
import type { CareerSitePage } from "@/lib/career-site/types";

export function AddPageModal({
  open,
  onClose,
  pages,
  submitting,
  onSubmit,
  onOpenExisting,
}: {
  open: boolean;
  onClose: () => void;
  pages: CareerSitePage[];
  submitting: boolean;
  onSubmit: (input: { templateId: PageTemplateId; title: string }) => Promise<void>;
  onOpenExisting: (pageId: string) => void;
}) {
  const [templateId, setTemplateId] = useState<PageTemplateId>("about");
  const [title, setTitle] = useState("About");

  const selected = useMemo(
    () => PAGE_TEMPLATES.find((item) => item.id === templateId) ?? PAGE_TEMPLATES[0],
    [templateId],
  );

  const existing = selected.uniqueKey
    ? findExistingUniquePage(pages, selected.uniqueKey)
    : undefined;

  useEffect(() => {
    if (!open) return;
    setTemplateId("about");
    setTitle("About");
  }, [open]);

  useEffect(() => {
    setTitle(selected.defaultTitle);
  }, [selected]);

  const handleConfirm = async () => {
    if (existing) {
      onOpenExisting(existing.id);
      onClose();
      return;
    }
    await onSubmit({
      templateId,
      title: title.trim() || selected.defaultTitle,
    });
  };

  return (
    <BuilderModalShell
      open={open}
      onClose={onClose}
      title="Add page"
      subtitle="Choose a ready-made page template, then customize it on the canvas."
      wide
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PAGE_TEMPLATES.map((template) => {
          const taken = template.uniqueKey
            ? findExistingUniquePage(pages, template.uniqueKey)
            : undefined;
          const active = template.id === templateId;

          return (
            <button
              key={template.id}
              type="button"
              onClick={() => setTemplateId(template.id)}
              className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-primary/50 bg-primary/10 shadow-[0_0_0_1px_rgba(var(--primary),0.2)]"
                  : "border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]"
              }`}
            >
              <div
                className={`pointer-events-none absolute inset-0 bg-linear-to-br opacity-80 ${template.accent}`}
              />
              <div className="relative">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="grid h-10 w-10 place-content-center rounded-xl border border-white/10 bg-black/20 text-lg">
                    {template.icon}
                  </span>
                  {taken ? (
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                      Exists
                    </span>
                  ) : null}
                </div>
                <p className="text-sm font-semibold tracking-tight">{template.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-white/45">
                  {template.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-white/[0.06] bg-black/25 p-4">
        <label htmlFor="page-title" className="block text-xs font-medium text-white/55">
          Page title
        </label>
        <input
          id="page-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={Boolean(existing)}
          className="mt-2 w-full rounded-xl border border-white/10 bg-[#1a1f28] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-primary disabled:opacity-50"
          placeholder={selected.defaultTitle}
        />
        <p className="mt-2 text-[11px] text-white/35">
          {existing
            ? "This system page already exists — open it to edit instead of creating a duplicate."
            : "Blocks from this template are added automatically. You can edit everything after."}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={submitting || (!existing && !title.trim())}
          onClick={() => void handleConfirm()}
          className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#12141a] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting
            ? "Adding…"
            : existing
              ? "Open existing page"
              : "Add page"}
        </button>
      </div>
    </BuilderModalShell>
  );
}
