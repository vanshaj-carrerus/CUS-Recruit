"use client";

import Link from "next/link";
import type { AnalyticsReport } from "@/lib/analytics";
import { REPORT_SIDEBAR } from "@/lib/analytics";

export function ReportSidebar({
  active,
  onSelect,
}: {
  active: AnalyticsReport;
  onSelect: (report: AnalyticsReport) => void;
}) {
  return (
    <aside className="surface-card h-fit rounded-2xl border border-border p-3 lg:sticky lg:top-20">
      <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/35">
        Reports
      </p>
      <div className="space-y-4">
        {REPORT_SIDEBAR.map((group) => (
          <div key={group.group}>
            <p className="mb-1 px-2 text-xs font-semibold text-foreground/45">
              {group.group}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = active === item.key;
                return (
                  <li key={item.key}>
                    <button
                      type="button"
                      onClick={() => onSelect(item.key)}
                      className={`flex w-full items-center rounded-xl px-3 py-2 text-left text-sm transition ${
                        isActive
                          ? "bg-secondary font-semibold text-primary"
                          : "text-foreground/60 hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-4 border-t border-border pt-3">
        <Link
          href="/dashboard/jobs"
          className="block rounded-xl px-3 py-2 text-xs font-medium text-foreground/45 transition hover:bg-muted hover:text-foreground"
        >
          ← Back to jobs
        </Link>
      </div>
    </aside>
  );
}
