"use client";

import { WIDGET_REGISTRY, widgetIcon } from "@/components/dashboard/dashboard-widget-registry";
import type { DashboardWidgetId } from "@/hooks/use-dashboard-layout";

export function WidgetLibraryTray({
  hiddenWidgets,
  onAdd,
}: {
  hiddenWidgets: DashboardWidgetId[];
  onAdd: (id: DashboardWidgetId) => void;
}) {
  return (
    <section className="animate-fade-up rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Widget library</h2>
          <p className="mt-0.5 text-xs text-foreground/50">
            {hiddenWidgets.length > 0
              ? "Add a widget back to your dashboard."
              : "Every available widget is already on your dashboard."}
          </p>
        </div>
      </div>

      {hiddenWidgets.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2.5">
          {hiddenWidgets.map((id) => {
            const meta = WIDGET_REGISTRY[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onAdd(id)}
                className="group flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-left transition hover:border-primary/40 hover:bg-primary/5"
              >
                <span className="grid h-8 w-8 shrink-0 place-content-center rounded-lg bg-secondary text-foreground/60 transition group-hover:bg-primary/15 group-hover:text-primary">
                  {widgetIcon(id)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-foreground">
                    {meta.title}
                  </span>
                  <span className="block text-[10px] font-medium text-foreground/40">
                    Tap to add
                  </span>
                </span>
                <span className="ml-1 grid h-5 w-5 shrink-0 place-content-center rounded-full bg-primary/15 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
