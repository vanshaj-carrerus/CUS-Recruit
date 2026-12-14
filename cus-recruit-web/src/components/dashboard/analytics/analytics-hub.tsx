"use client";

import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ANALYTICS_TABS,
  DEFAULT_REPORT_BY_TAB,
  isAnalyticsReport,
  isAnalyticsTab,
  isDateRangeKey,
  reportImpliesTab,
  type AnalyticsReport,
  type AnalyticsTab,
  type DateRangeKey,
} from "@/lib/analytics";
import { useAnalyticsData } from "@/hooks/use-analytics-data";
import { useSession } from "@/hooks/use-session";
import { CARD, Icon, type IconName } from "@/components/dashboard/analytics/kit";
import { OverviewTab } from "@/components/dashboard/analytics/overview-tab";
import { JobsTab } from "@/components/dashboard/analytics/jobs-tab";
import { EmployeesTab } from "@/components/dashboard/analytics/employees-tab";
import { ReportsTab } from "@/components/dashboard/analytics/reports-tab";

const TAB_ICONS: Record<AnalyticsTab, IconName> = {
  overview: "grid",
  jobs: "briefcase",
  employees: "users",
  reports: "chart",
};

export function AnalyticsHub() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { hasPermission, loading: sessionLoading } = useSession();
  const canAnalytics = hasPermission("jobs.manage") || hasPermission("applications.manage");

  useEffect(() => {
    if (!sessionLoading && !canAnalytics) {
      router.replace("/dashboard");
    }
  }, [sessionLoading, canAnalytics, router]);

  const tabParam = searchParams.get("tab") ?? "overview";
  const reportParam = searchParams.get("report") ?? "";
  const rangeParam = searchParams.get("range") ?? "28";

  const range: DateRangeKey = isDateRangeKey(rangeParam) ? rangeParam : "28";
  // A report-only link (e.g. ?report=hires) always opens the Reports tab.
  const reportFromUrl = isAnalyticsReport(reportParam) ? reportParam : null;
  const tab: AnalyticsTab =
    reportFromUrl && reportImpliesTab(reportFromUrl) === "reports"
      ? "reports"
      : isAnalyticsTab(tabParam)
        ? tabParam
        : "overview";
  const report: AnalyticsReport =
    tab === "reports"
      ? reportFromUrl && reportImpliesTab(reportFromUrl) === "reports"
        ? reportFromUrl
        : DEFAULT_REPORT_BY_TAB.reports
      : DEFAULT_REPORT_BY_TAB[tab];

  const { snapshot, isLoading, error } = useAnalyticsData(range);

  const replaceParams = useCallback(
    (patch: { tab?: AnalyticsTab; report?: AnalyticsReport; range?: DateRangeKey }) => {
      const next = new URLSearchParams(searchParams.toString());
      next.set("tab", patch.tab ?? tab);
      next.set("report", patch.report ?? report);
      next.set("range", patch.range ?? range);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [pathname, range, report, router, searchParams, tab],
  );

  const onRangeChange = (r: DateRangeKey) => replaceParams({ range: r });

  if (sessionLoading || !canAnalytics) {
    return null;
  }

  return (
    <div className="animate-fade-up w-full space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-foreground">Analytics</h1>
          <p className="mt-0.5 text-[13px] text-foreground/50">
            Pipeline, hiring velocity, and team activity across your roles.
          </p>
        </div>

        <nav className={`${CARD} flex flex-wrap items-center gap-1 rounded-full p-1.5`}>
          {ANALYTICS_TABS.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() =>
                  replaceParams({ tab: item.key, report: DEFAULT_REPORT_BY_TAB[item.key] })
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold transition ${
                  active
                    ? "bg-[#9365FF] text-white shadow-[0_6px_14px_-6px_rgba(147,101,255,0.6)]"
                    : "text-foreground/65 hover:text-[#9365FF]"
                }`}
              >
                <Icon name={TAB_ICONS[item.key]} className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {isLoading ? (
        <div className={`${CARD} flex min-h-[40vh] items-center justify-center`}>
          <p className="text-sm text-foreground/50">Loading analytics…</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-4 text-sm text-destructive">
          {error}
        </div>
      ) : snapshot ? (
        tab === "overview" ? (
          <OverviewTab data={snapshot} range={range} onRangeChange={onRangeChange} />
        ) : tab === "jobs" ? (
          <JobsTab data={snapshot} />
        ) : tab === "employees" ? (
          <EmployeesTab data={snapshot} range={range} onRangeChange={onRangeChange} />
        ) : (
          <ReportsTab
            data={snapshot}
            report={report}
            range={range}
            onRangeChange={onRangeChange}
            onReportChange={(r) => replaceParams({ tab: "reports", report: r })}
          />
        )
      ) : null}
    </div>
  );
}
