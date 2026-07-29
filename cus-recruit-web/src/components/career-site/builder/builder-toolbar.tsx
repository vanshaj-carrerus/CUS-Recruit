"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import type { CareerSiteStatus, ViewportMode } from "@/lib/career-site/types";

function ViewportIcon({ mode }: { mode: ViewportMode }) {
  if (mode === "mobile") {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
        <rect x="7" y="2" width="10" height="20" rx="2" />
        <line x1="12" y1="18" x2="12.01" y2="18" />
      </svg>
    );
  }
  if (mode === "tablet") {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <line x1="12" y1="18" x2="12.01" y2="18" />
      </svg>
    );
  }
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function Divider() {
  return <div className="mx-0.5 hidden h-5 w-px shrink-0 bg-white/10 sm:block" aria-hidden />;
}

function IconButton({
  onClick,
  disabled,
  title,
  children,
  href,
}: {
  onClick?: () => void;
  disabled?: boolean;
  title: string;
  children: ReactNode;
  href?: string;
}) {
  const className = `inline-flex h-8 w-8 items-center justify-center rounded-full text-white/55 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 ${
    disabled ? "" : "cursor-pointer"
  }`;

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" title={title} className={className}>
        {children}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} disabled={disabled} title={title} className={className}>
      {children}
    </button>
  );
}

function StatusDot({
  status,
  hasUnpublishedChanges,
}: {
  status: CareerSiteStatus;
  hasUnpublishedChanges: boolean;
}) {
  if (hasUnpublishedChanges) {
    return (
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.7)]"
        title="Unsaved changes"
      />
    );
  }
  if (status === "published") {
    return (
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.7)]"
        title="Live"
      />
    );
  }
  return <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/30" title="Draft" />;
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
    <header className="shrink-0 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="mx-auto flex max-w-[1400px] items-center justify-center">
        <nav
          className="flex w-full max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/[0.08] bg-[#1a1d23]/95 px-1.5 py-1.5 text-white shadow-[0_8px_40px_-12px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:w-auto sm:gap-1.5 sm:px-2 sm:py-1.5"
          aria-label="Builder toolbar"
        >
          {/* Project / back */}
          <div className="flex min-w-0 items-center gap-1 pl-0.5">
            <Link
              href="/dashboard"
              title="Back to dashboard"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/55 transition hover:bg-white/10 hover:text-white"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </Link>
            <div className="flex min-w-0 max-w-[140px] items-center gap-2 sm:max-w-[200px]">
              <StatusDot status={status} hasUnpublishedChanges={hasUnpublishedChanges} />
              <span className="truncate text-[13px] font-medium tracking-tight text-white/90">
                {activePageTitle}
              </span>
            </div>
          </div>

          <Divider />

          {/* Mode: Design / Preview */}
          <div className="flex shrink-0 items-center rounded-full bg-black/35 p-0.5">
            <button
              type="button"
              onClick={() => onModeChange("design")}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-medium transition sm:px-3 ${
                mode === "design"
                  ? "bg-white/[0.14] text-white shadow-sm"
                  : "text-white/45 hover:text-white/75"
              }`}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              <span className="hidden sm:inline">Design</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange("preview")}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-medium transition sm:px-3 ${
                mode === "preview"
                  ? "bg-white/[0.14] text-white shadow-sm"
                  : "text-white/45 hover:text-white/75"
              }`}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18M9 21V9" />
              </svg>
              <span className="hidden sm:inline">Preview</span>
            </button>
          </div>

          <Divider />

          {/* Viewport */}
          <div className="flex shrink-0 items-center gap-0.5">
            {(["desktop", "tablet", "mobile"] as ViewportMode[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onViewportChange(item)}
                title={`${item} preview`}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
                  viewport === item
                    ? "bg-white/[0.14] text-white"
                    : "text-white/40 hover:bg-white/8 hover:text-white/80"
                }`}
              >
                <ViewportIcon mode={item} />
              </button>
            ))}
          </div>

          <Divider />

          {/* Utilities */}
          <div className="flex shrink-0 items-center gap-0.5">
            <IconButton onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl+Z)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 7v6h6" />
                <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6.7 3L3 13" />
              </svg>
            </IconButton>
            <IconButton onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl+Y)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 7v6h-6" />
                <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6.7 3L21 13" />
              </svg>
            </IconButton>
            <IconButton
              onClick={onSave}
              disabled={saving}
              title={saving ? "Saving…" : "Save (Ctrl+S)"}
            >
              {saving ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                  <polyline points="17 21 17 13 7 13 7 21" />
                  <polyline points="7 3 7 8 15 8" />
                </svg>
              )}
            </IconButton>
            <IconButton href={`/careers/${tenantSlug}`} title="Open live site">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </IconButton>
          </div>

          <Divider />

          {/* Primary CTA */}
          <button
            type="button"
            onClick={onPublish}
            disabled={publishing || !hasUnpublishedChanges}
            className="ml-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[12px] font-semibold text-[#12141a] shadow-sm transition hover:bg-white/92 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="opacity-80">
              <path d="M12 2l1.5 5.5L19 9l-5.5 1.5L12 16l-1.5-5.5L5 9l5.5-1.5L12 2zm6 11l.8 2.7L22 16.5l-3.2.8L18 20l-.8-2.7L14 16.5l2.7-.8L18 13zM6 14l.6 2L9 16.5l-2.4.6L6 19l-.6-2L3 16.5l2.4-.6L6 14z" />
            </svg>
            {publishing ? "Publishing…" : "Publish"}
          </button>
        </nav>
      </div>
    </header>
  );
}
