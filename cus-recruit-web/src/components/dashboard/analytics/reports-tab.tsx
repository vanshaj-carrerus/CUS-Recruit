"use client";

import { useMemo, useState } from "react";
import {
  exportCsv,
  type AnalyticsReport,
  type AnalyticsSnapshot,
  type DateRangeKey,
} from "@/lib/analytics";
import { PIPELINE_STAGES } from "@/lib/stages";
import {
  CARD,
  ExportButton,
  Icon,
  PillButton,
  RangeDropdown,
  type IconName,
} from "@/components/dashboard/analytics/kit";
import { StackedColumns } from "@/components/dashboard/analytics/viz";
import { STAGE_COLORS } from "@/components/dashboard/analytics/overview-tab";
import {
  ActivityReport,
  CareerSiteEmpty,
  ConversionReport,
  ReferralsReport,
} from "@/components/dashboard/analytics/reports";
import {
  DevicesScreen,
  TrafficSourcesScreen,
  VisitorsScreen,
} from "@/components/dashboard/analytics/career-site-screens";
import { emptyCareerSiteStats } from "@/lib/career-site-analytics";
import {
  HiresScreen,
  JobsOverviewScreen,
  RejectReasonsScreen,
} from "@/components/dashboard/analytics/report-screens";

type Category = "career" | "recruitment" | "team";

const CATEGORIES: {
  key: Category;
  title: string;
  description: string;
  reports: { key: AnalyticsReport; label: string; icon: IconName }[];
}[] = [
  {
    key: "career",
    title: "Career Site",
    description: "Website analytics",
    reports: [
      { key: "visitors", label: "Visitors", icon: "users" },
      { key: "devices", label: "Devices", icon: "device" },
      { key: "traffic", label: "Traffic Sources", icon: "share" },
      { key: "promotions", label: "Promotions", icon: "megaphone" },
    ],
  },
  {
    key: "recruitment",
    title: "Recruitment",
    description: "Hiring and pipeline analytics",
    reports: [
      { key: "pipeline", label: "Pipeline overview", icon: "layers" },
      { key: "conversion", label: "Conversion", icon: "funnel" },
      { key: "hires", label: "Hires", icon: "check" },
      { key: "jobs-overview", label: "Jobs overview", icon: "briefcase" },
      { key: "rejects", label: "Reject reasons", icon: "x" },
    ],
  },
  {
    key: "team",
    title: "Team",
    description: "Team activity and collaboration",
    reports: [
      { key: "activity", label: "Activity", icon: "activity" },
      { key: "referrals", label: "Referrals", icon: "gift" },
    ],
  },
];

const REPORT_DESCRIPTION: Partial<Record<AnalyticsReport, string>> = {
  pipeline: "Track stage distribution, candidate progression, and hiring pipeline health.",
  conversion: "See how candidates move from one stage to the next.",
  hires: "Track your hiring outcomes and analyze conversion across teams and sources.",
  "jobs-overview": "Track your job postings, applications and conversions at a glance.",
  rejects: "Understand why candidates are not moving forward.",
  visitors: "Track visitors and engagement on your career site.",
  devices: "Understand the devices your visitors use to access your career site.",
  traffic: "See where your career site visitors are coming from.",
  promotions: "Performance of promoted job campaigns.",
  activity: "Pipeline activity attributed to each team member.",
  referrals: "Sourced and referred candidates by channel.",
};

function categoryOf(report: AnalyticsReport): Category {
  return CATEGORIES.find((c) => c.reports.some((r) => r.key === report))?.key ?? "recruitment";
}

function PipelineOverview({ data }: { data: AnalyticsSnapshot }) {
  const [granularity, setGranularity] = useState<"daily" | "weekly">("daily");

  const buckets = useMemo(() => {
    const days = data.timeline.map((d) => ({ label: d.label, values: { ...d.byStage } }));
    if (granularity === "daily") return days;
    const weeks: { label: string; values: Record<string, number> }[] = [];
    for (let i = 0; i < days.length; i += 7) {
      const chunk = days.slice(i, i + 7);
      const values: Record<string, number> = {};
      for (const d of chunk) {
        for (const [k, v] of Object.entries(d.values)) values[k] = (values[k] ?? 0) + v;
      }
      weeks.push({ label: chunk[0].label, values });
    }
    return weeks;
  }, [data.timeline, granularity]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {PIPELINE_STAGES.map((s) => (
          <div key={s.key} className={`${CARD} px-4 py-4`}>
            <p className="text-[11px] font-medium text-foreground/60">{s.label}</p>
            <p className="mt-2 text-[22px] font-bold leading-none text-foreground tabular-nums">
              {data.stageTotals[s.key]}
            </p>
          </div>
        ))}
      </div>

      <section className={`${CARD} p-6 sm:p-7`}>
        <div className="mb-8 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-[16px] font-bold text-foreground">Pipeline over time</h3>
            <p className="mt-0.5 text-[11px] text-foreground/45">
              {granularity === "daily" ? "Daily" : "Weekly"} stage composition for new applications
            </p>
          </div>
          <div className="flex rounded-full bg-[#F1F1F6] p-1 dark:bg-white/6">
            {(["daily", "weekly"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGranularity(g)}
                className={`rounded-full px-3.5 py-1 text-[12px] font-semibold capitalize transition ${
                  granularity === g
                    ? "bg-[#9365FF] text-white shadow-[0_4px_10px_-4px_rgba(147,101,255,0.6)]"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <StackedColumns
          buckets={buckets}
          series={PIPELINE_STAGES.map((s) => ({
            key: s.key,
            label: s.label,
            color: STAGE_COLORS[s.key],
          }))}
        />

        <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-border pt-5">
          {PIPELINE_STAGES.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 text-[11px] text-foreground/65">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STAGE_COLORS[s.key] }} />
              {s.label}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}

function ReportBody({ report, data }: { report: AnalyticsReport; data: AnalyticsSnapshot }) {
  // Visitor tracking isn't stored yet — render the career-site screens from an empty snapshot.
  const site = emptyCareerSiteStats(data.timeline);
  switch (report) {
    case "conversion":
      return <ConversionReport data={data} />;
    case "hires":
      return <HiresScreen data={data} />;
    case "jobs-overview":
      return <JobsOverviewScreen data={data} />;
    case "rejects":
      return <RejectReasonsScreen data={data} />;
    case "activity":
      return <ActivityReport data={data} />;
    case "referrals":
      return <ReferralsReport data={data} />;
    case "visitors":
      return <VisitorsScreen stats={site} />;
    case "devices":
      return <DevicesScreen stats={site} />;
    case "traffic":
      return <TrafficSourcesScreen stats={site} />;
    case "promotions":
      return (
        <CareerSiteEmpty
          title="Promotions"
          description="Career site tracking is not connected yet. Once it is, promoted job campaign results will appear here."
        />
      );
    default:
      return <PipelineOverview data={data} />;
  }
}

export function ReportsTab({
  data,
  report,
  range,
  onReportChange,
  onRangeChange,
}: {
  data: AnalyticsSnapshot;
  report: AnalyticsReport;
  range: DateRangeKey;
  onReportChange: (r: AnalyticsReport) => void;
  onRangeChange: (r: DateRangeKey) => void;
}) {
  const category = categoryOf(report);
  const current = CATEGORIES.find((c) => c.key === category)!;
  const reportLabel =
    current.reports.find((r) => r.key === report)?.label ?? current.reports[0].label;

  const exportPipeline = () =>
    exportCsv(
      "pipeline-over-time.csv",
      ["Date", ...PIPELINE_STAGES.map((s) => s.label), "Total"],
      data.timeline.map((d) => [
        d.date,
        ...PIPELINE_STAGES.map((s) => String(d.byStage[s.key])),
        String(d.applications),
      ]),
    );

  const title =
    report === "jobs-overview"
      ? "Jobs Overview"
      : report === "visitors"
        ? "Website Analytics"
        : report === "devices"
          ? "Devices"
          : report === "traffic"
            ? "Traffic Sources"
      : report === "rejects"
        ? "Reject Reasons"
        : `${current.title} – ${reportLabel}`;

  const header = (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-[18px] font-bold tracking-tight text-foreground">{title}</h2>
        <p className="mt-0.5 text-[12px] text-foreground/50">{REPORT_DESCRIPTION[report]}</p>
      </div>
      <div className="flex items-center gap-2">
        <RangeDropdown value={range} onChange={onRangeChange} />
        {report === "pipeline" ? <ExportButton onClick={() => exportPipeline()} /> : null}
      </div>
    </div>
  );

  const pills = (
    <div className="flex flex-wrap gap-2">
      {current.reports.map((r) => (
        <PillButton key={r.key} active={r.key === report} onClick={() => onReportChange(r.key)}>
          <Icon name={r.icon} className="h-3.5 w-3.5" />
          {r.label}
        </PillButton>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {CATEGORIES.map((c) => {
          const active = c.key === category;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => onReportChange(c.reports[0].key)}
              className={`rounded-2xl border bg-surface px-5 py-5 text-left transition ${
                active
                  ? "border-[#9365FF] shadow-[0_0_0_3px_rgba(147,101,255,0.12)]"
                  : "border-transparent hover:border-[#9365FF]/40 dark:border-border"
              }`}
            >
              <p className="text-[14px] font-bold text-foreground">{c.title}</p>
              <p className="mt-0.5 text-[11px] text-foreground/45">{c.description}</p>
            </button>
          );
        })}
      </div>

      {report === "pipeline" ? (
        <>
          {header}
          {pills}
        </>
      ) : (
        <>
          {pills}
          {header}
        </>
      )}

      <ReportBody report={report} data={data} />
    </div>
  );
}
