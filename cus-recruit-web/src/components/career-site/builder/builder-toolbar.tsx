"use client";

import Link from "next/link";

import type { CareerSiteStatus, ViewportMode } from "@/lib/career-site/types";

function ViewportIcon({ mode }: { mode: ViewportMode }) {
  if (mode === "mobile") {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="7" y="2" width="10" height="20" rx="2" />
        <line x1="12" y1="18" x2="12" y2="18.01" />
      </svg>
    );
  }
  if (mode === "tablet") {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <line x1="12" y1="18" x2="12" y2="18.01" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="4" width="20" height="14" rx="2" />
      <line x1="8" y1="20" x2="16" y2="20" />
      <line x1="12" y1="18" x2="12" y2="20" />
    </svg>
  );
}

function StatusBadge({
  status,
  hasUnpublishedChanges,
}: {
  status: CareerSiteStatus;
  hasUnpublishedChanges: boolean;
}) {
  if (hasUnpublishedChanges) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        Unsaved changes
      </span>
    );
  }

  if (status === "published") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        Live
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/50">
      <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
      Draft
    </span>
  );
}

export function BuilderToolbar({
  viewport,
  onViewportChange,
  mode,
  onModeChange,
  saving,
  publishing,
  hasUnpublishedChanges,
  status,
  tenantSlug,
  activePageTitle,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSave,
  onPublish,
}: {
  viewport: ViewportMode;
  onViewportChange: (viewport: ViewportMode) => void;
  mode: "design" | "preview";
  onModeChange: (mode: "design" | "preview") => void;
  saving: boolean;
  publishing: boolean;
  hasUnpublishedChanges: boolean;
  status: CareerSiteStatus;
  tenantSlug: string;
  activePageTitle: string;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onPublish: () => void;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#12151a] px-4 text-white">
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href="/dashboard"
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-white/60 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Dashboard
        </Link>

        <div className="hidden h-5 w-px bg-white/10 sm:block" />

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold tracking-tight">Career Site Builder</p>
            <StatusBadge status={status} hasUnpublishedChanges={hasUnpublishedChanges} />
          </div>
          <p className="truncate text-[11px] text-white/40">
            Editing <span className="text-white/60">{activePageTitle}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0f1115] p-1">
        {(["desktop", "tablet", "mobile"] as ViewportMode[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onViewportChange(item)}
            title={`${item} preview`}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition ${
              viewport === item
                ? "bg-primary text-white shadow-sm"
                : "text-white/50 hover:bg-white/5 hover:text-white/80"
            }`}
          >
            <ViewportIcon mode={item} />
            <span className="hidden md:inline">{item}</span>
          </button>
        ))}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <div className="flex items-center rounded-xl border border-white/10 bg-[#0f1115] p-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-white/60 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-white/60 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            Redo
          </button>
        </div>

        <div className="flex items-center rounded-xl border border-white/10 bg-[#0f1115] p-1">
          <button
            type="button"
            onClick={() => onModeChange("design")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === "design"
                ? "bg-white text-[#12151a] shadow-sm"
                : "text-white/60 hover:text-white"
            }`}
          >
            Design
          </button>
          <button
            type="button"
            onClick={() => onModeChange("preview")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === "preview"
                ? "bg-white text-[#12151a] shadow-sm"
                : "text-white/60 hover:text-white"
            }`}
          >
            Preview
          </button>
        </div>

        <a
          href={`/careers/${tenantSlug}`}
          target="_blank"
          rel="noreferrer"
          className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/60 transition hover:border-white/20 hover:bg-white/10 hover:text-white lg:flex"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          Open live
        </a>

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          title="Save (Ctrl+S)"
          className="rounded-lg border border-white/10 bg-secondary px-3 py-1.5 text-xs font-medium text-primary transition hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={onPublish}
          disabled={publishing || !hasUnpublishedChanges}
          className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {publishing ? "Publishing…" : "Publish"}
        </button>
      </div>
    </header>
  );
}
