"use client";

import type { ReactNode } from "react";

export function KpiStrip({
  items,
}: {
  items: Array<{ label: string; value: string | number; hint?: string }>;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="group surface-card relative isolate overflow-hidden rounded-2xl border border-border px-5 py-4 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_24px_48px_-20px_rgba(var(--primary-shadow),0.4)]"
        >
          {/* soft corner spotlight */}
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/25 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
          {/* diagonal shimmer sweep */}
          <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-primary/10 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:left-full group-hover:opacity-100" />
          {/* hairline glow ring */}
          <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 shadow-[inset_0_0_0_1px_rgba(var(--primary-shadow),0.35)] transition-opacity duration-300 group-hover:opacity-100" />

          <div className="relative">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/40 transition-colors duration-300 group-hover:text-primary/70">
              {item.label}
            </p>
            <p className="mt-2 origin-left text-2xl font-semibold tracking-tight text-foreground transition-transform duration-300 ease-out group-hover:scale-[1.04]">
              {item.value}
            </p>
            {item.hint ? (
              <p className="mt-1 text-xs text-foreground/45 transition-colors duration-300 group-hover:text-foreground/65">
                {item.hint}
              </p>
            ) : (
              <p className="mt-1 text-xs text-transparent transition-colors duration-300 group-hover:text-foreground/40">
                Selected period
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReportPanel({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="surface-card rounded-2xl border border-border">
      <div className="flex flex-wrap items-start justify-between gap-3 overflow-hidden rounded-t-2xl border-b border-border px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          {description ? (
            <p className="mt-0.5 text-sm text-foreground/50">{description}</p>
          ) : null}
        </div>
        {actions}
      </div>
      <div className="overflow-visible p-5 sm:p-6">{children}</div>
    </section>
  );
}

export function EmptyReport({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
      <div className="grid h-12 w-12 place-content-center rounded-2xl bg-secondary text-primary">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      </div>
      <h3 className="mt-4 text-sm font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-foreground/50">{description}</p>
    </div>
  );
}

export function ExportCsvButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground/70 transition hover:border-primary/30 hover:text-primary"
    >
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
      Export CSV
    </button>
  );
}
