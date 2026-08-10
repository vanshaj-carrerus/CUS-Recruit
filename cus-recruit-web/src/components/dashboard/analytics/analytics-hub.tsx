"use client";

import { useCallback, useEffect, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ANALYTICS_TABS,
  DATE_RANGE_OPTIONS,
  DEFAULT_REPORT_BY_TAB,
  REPORT_SIDEBAR,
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
import { ReportSidebar } from "@/components/dashboard/analytics/report-sidebar";
import {
  ActivityReport,
  CareerSiteEmpty,
  ConversionReport,
  EmployeesReport,
  HiresReport,
  JobsOverviewReport,
  JobsReport,
  OverviewReport,
  PipelineReport,
  ReferralsReport,
  RejectsEmpty,
} from "@/components/dashboard/analytics/reports";

function reportTitle(report: AnalyticsReport) {
  const map: Record<AnalyticsReport, string> = {
    overview: "Overview",
    jobs: "Jobs",
    employees: "Employees",
    visitors: "Visitors",
    devices: "Devices",
    traffic: "Traffic sources",
    promotions: "Promotions",
    pipeline: "Pipeline overview",
    conversion: "Pipeline conversion",
    hires: "Hires",
    "jobs-overview": "Jobs overview",
    rejects: "Reject reasons",
    activity: "Activity",
    referrals: "Referrals",
  };
  return map[report];
}

export function AnalyticsHub() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { hasPermission, loading: sessionLoading } = useSession();
  const canAnalytics =
    hasPermission("jobs.manage") || hasPermission("applications.manage");

  useEffect(() => {
    if (!sessionLoading && !canAnalytics) {
      router.replace("/dashboard");
    }
  }, [sessionLoading, canAnalytics, router]);

  const tabParam = searchParams.get("tab") ?? "overview";
  const reportParam = searchParams.get("report");
  const rangeParam = searchParams.get("range") ?? "28";

  const tab: AnalyticsTab = isAnalyticsTab(tabParam) ? tabParam : "overview";
  const range: DateRangeKey = isDateRangeKey(rangeParam) ? rangeParam : "28";
  const report: AnalyticsReport =
    reportParam && isAnalyticsReport(reportParam)
      ? reportParam
      : DEFAULT_REPORT_BY_TAB[tab];

  const { snapshot, isLoading, error } = useAnalyticsData(range);

  const replaceParams = useCallback(
    (patch: { tab?: AnalyticsTab; report?: AnalyticsReport; range?: DateRangeKey }) => {
      const next = new URLSearchParams(searchParams.toString());
      const nextTab = patch.tab ?? tab;
      const nextReport = patch.report ?? report;
      const nextRange = patch.range ?? range;
      next.set("tab", nextTab);
      next.set("report", nextReport);
      next.set("range", nextRange);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [pathname, range, report, router, searchParams, tab],
  );

  const onTabChange = (nextTab: AnalyticsTab) => {
    replaceParams({
      tab: nextTab,
      report: DEFAULT_REPORT_BY_TAB[nextTab],
    });
  };

  const onReportSelect = (nextReport: AnalyticsReport) => {
    replaceParams({
      report: nextReport,
      tab: reportImpliesTab(nextReport),
    });
  };

  const panel = useMemo(() => {
    if (!snapshot) return null;

    switch (report) {
      case "overview":
        return <OverviewReport data={snapshot} />;
      case "jobs":
        return <JobsReport data={snapshot} />;
      case "jobs-overview":
        return <JobsOverviewReport data={snapshot} />;
      case "employees":
        return <EmployeesReport data={snapshot} />;
      case "activity":
        return <ActivityReport data={snapshot} />;
      case "pipeline":
        return <PipelineReport data={snapshot} />;
      case "conversion":
        return <ConversionReport data={snapshot} />;
      case "hires":
        return <HiresReport data={snapshot} />;
      case "rejects":
        return <RejectsEmpty />;
      case "referrals":
        return <ReferralsReport data={snapshot} />;
      case "visitors":
        return (
          <CareerSiteEmpty
            title="Visitors"
            description="Career site session and pageview tracking is not enabled yet. Connect tracking to unlock visitor trends."
          />
        );
      case "devices":
        return (
          <CareerSiteEmpty
            title="Devices"
            description="Device breakdown will appear once career site analytics tracking is connected."
          />
        );
      case "traffic":
        return (
          <CareerSiteEmpty
            title="Traffic sources"
            description="Traffic source attribution requires career site analytics tracking."
          />
        );
      case "promotions":
        return (
          <CareerSiteEmpty
            title="Promotions"
            description="Promotion performance will show here after campaign tracking is available."
          />
        );
      default:
        return <OverviewReport data={snapshot} />;
    }
  }, [report, snapshot]);

  if (sessionLoading || !canAnalytics) {
    return null;
  }

  return (
    <div className="animate-fade-up space-y-6 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="page-eyebrow">Insights</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-foreground/50">
            Pipeline, hiring velocity, and team activity across your roles.
          </p>
        </div>

        <div className="flex rounded-xl border border-border bg-muted p-0.5">
          {DATE_RANGE_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => replaceParams({ range: option.key })}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                range === option.key
                  ? "bg-surface text-foreground shadow-sm"
                  : "text-foreground/50 hover:text-foreground"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 border-b border-border">
        {ANALYTICS_TABS.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onTabChange(item.key)}
              className={`relative px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? "text-primary"
                  : "text-foreground/50 hover:text-foreground"
              }`}
            >
              {item.label}
              {active ? (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <div className="hidden lg:block">
          <ReportSidebar active={report} onSelect={onReportSelect} />
        </div>

        <div className="min-w-0 space-y-4">
          <div className="lg:hidden">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-foreground/40">
              Report
            </label>
            <select
              value={report}
              onChange={(e) => onReportSelect(e.target.value as AnalyticsReport)}
              className="input-field w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-[3px] focus:ring-primary/10"
            >
              <optgroup label="Tabs">
                <option value="overview">Overview</option>
                <option value="jobs">Jobs</option>
                <option value="employees">Employees</option>
              </optgroup>
              {REPORT_SIDEBAR.map((group) => (
                <optgroup key={group.group} label={group.group}>
                  {group.items.map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {report !== "overview" &&
            report !== "jobs" &&
            report !== "employees" && (
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                {reportTitle(report)}
              </h2>
            )}

          {isLoading && (
            <div className="flex min-h-[40vh] items-center justify-center rounded-2xl border border-border bg-surface">
              <p className="text-sm text-foreground/50">Loading analytics…</p>
            </div>
          )}

          {!isLoading && error && (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-4 text-sm text-destructive">
              {error}
            </div>
          )}

          {!isLoading && !error && panel}
        </div>
      </div>
    </div>
  );
}
