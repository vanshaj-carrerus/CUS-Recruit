/** Shared Tailwind class strings for consistent UI across the app. */

export const inputClass =
  "input-field w-full rounded-xl border border-border/80 bg-surface/80 px-3.5 py-2.5 text-sm text-foreground shadow-sm outline-none transition placeholder:text-foreground/35 focus:border-primary/50 focus:bg-surface focus:ring-[3px] focus:ring-primary/10";

export const btnPrimary =
  "btn-primary inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition disabled:opacity-60";

export const btnPrimaryFull = `${btnPrimary} w-full py-3`;

export const btnSecondary =
  "btn-secondary inline-flex items-center justify-center gap-2 rounded-xl border border-border/80 bg-surface/80 px-4 py-2.5 text-sm font-semibold text-foreground shadow-sm transition hover:bg-muted disabled:opacity-60";

export const btnGhost =
  "btn-ghost inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-foreground/70 transition hover:bg-muted hover:text-foreground disabled:opacity-60";

export const alertError = "alert-error rounded-xl px-3.5 py-2.5 text-sm";
export const alertWarning = "alert-warning rounded-xl px-3.5 py-2.5 text-sm";

export const modalOverlay = "modal-overlay fixed inset-0 z-50 flex items-center justify-center px-4";
export const modalPanel = "modal-panel w-full max-w-md rounded-2xl p-6";

export const pageEyebrow = "page-eyebrow";
export const pageTitle = "page-title";
export const pageDescription = "page-description";
