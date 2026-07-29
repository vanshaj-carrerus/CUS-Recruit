"use client";

import Link from "next/link";
import type { AnalyticsSnapshot } from "@/lib/analytics";
import { PIPELINE_STAGES } from "@/lib/stages";
import {
  DonutChart,
  FunnelSteps,
  HorizontalBars,
  Sparkline,
  StackedTimeline,
  STAGE_CHART_COLORS,
} from "@/components/dashboard/analytics/charts";
import {
  EmptyReport,
  ExportCsvButton,
  KpiStrip,
  ReportPanel,
} from "@/components/dashboard/analytics/ui";
import { exportCsv } from "@/lib/analytics";
import { formatShortDate } from "@/lib/time";

export function OverviewReport({ data }: { data: AnalyticsSnapshot }) {
  const spark = data.timeline.map((d) => d.applications);

  return (
    <div className="space-y-5">
      <KpiStrip
        items={[
          {
            label: "Open roles",
            value: data.jobs.filter((j) => j.status === "published").length,
            hint: `${data.kpis.jobCount} total jobs`,
          },
          {
            label: "Candidates",
            value: data.kpis.candidateCount,
            hint: "In selected period",
          },
          {
            label: "Hires",
            value: data.kpis.hiredCount,
            hint: `${data.kpis.hireRate}% hire rate`,
          },
          {
            label: "Avg. time to hire",
            value:
              data.kpis.avgTimeToHireDays != null
                ? `${data.kpis.avgTimeToHireDays}d`
                : "—",
            hint: "From application date",
          },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ReportPanel
            title="Applications over time"
            description="Daily applications in the selected range"
          >
            <Sparkline
              values={spark}
              labels={data.timeline.map((d) => d.label)}
              valueLabel="Applications"
            />
          </ReportPanel>
        </div>
        <div className="lg:col-span-2">
          <ReportPanel title="Pipeline mix" description="Current stage distribution">
            <DonutChart
              centerLabel="Total"
              centerValue={String(data.kpis.candidateCount)}
              segments={PIPELINE_STAGES.map((s) => ({
                label: s.label,
                value: data.stageTotals[s.key],
                color: STAGE_CHART_COLORS[s.key],
              }))}
            />
          </ReportPanel>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ReportPanel title="Stage volumes" description="Candidates per stage">
          <HorizontalBars
            data={PIPELINE_STAGES.map((s) => ({
              label: s.label,
              value: data.stageTotals[s.key],
            }))}
          />
        </ReportPanel>
        <ReportPanel title="Top roles by applications">
          {data.jobRows.filter((j) => j.applications > 0).length === 0 ? (
            <p className="text-sm text-foreground/45">No applications in this period.</p>
          ) : (
            <HorizontalBars
              unit="applications"
              data={[...data.jobRows]
                .sort((a, b) => b.applications - a.applications)
                .slice(0, 6)
                .map((job) => ({
                  label: job.title,
                  value: job.applications,
                  hint: `${job.hired} hired · ${job.conversionRate}% conversion`,
                }))}
            />
          )}
        </ReportPanel>
      </div>
    </div>
  );
}

export function PipelineReport({ data }: { data: AnalyticsSnapshot }) {
  return (
    <div className="space-y-5">
      <KpiStrip
        items={[
          { label: "Applied", value: data.stageTotals.applied },
          { label: "Screening", value: data.stageTotals.screening },
          { label: "Interview", value: data.stageTotals.interview },
          { label: "Hired", value: data.stageTotals.hired },
        ]}
      />

      <ReportPanel
        title="Pipeline over time"
        description="Daily stage composition for new applications"
      >
        <StackedTimeline
          days={data.timeline.map((d) => ({
            label: d.label,
            stages: PIPELINE_STAGES.map((s) => ({
              key: s.key,
              value: d.byStage[s.key],
              color: STAGE_CHART_COLORS[s.key],
            })),
          }))}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          {PIPELINE_STAGES.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 text-xs text-foreground/55">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: STAGE_CHART_COLORS[s.key] }}
              />
              {s.label}
            </span>
          ))}
        </div>
      </ReportPanel>

      <ReportPanel title="Live stage counts">
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {PIPELINE_STAGES.map((s) => {
            const count = data.stageTotals[s.key];
            const total = data.kpis.candidateCount || 1;
            const pct = Math.round((count / total) * 1000) / 10;
            return (
              <div
                key={s.key}
                className="group relative rounded-xl border border-border bg-surface/60 px-4 py-4 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_10px_28px_-12px_rgba(var(--primary-shadow),0.3)]"
              >
                <div
                  className="mx-auto mb-2 h-1 w-8 rounded-full opacity-70 transition-all duration-300 group-hover:w-12 group-hover:opacity-100"
                  style={{ backgroundColor: STAGE_CHART_COLORS[s.key] }}
                />
                <p className="text-2xl font-semibold tabular-nums text-foreground">
                  {count}
                </p>
                <p className="mt-1 text-xs font-medium text-foreground/50">{s.label}</p>
                <p className="mt-1 text-[10px] font-medium text-transparent transition-colors group-hover:text-foreground/45">
                  {pct}% of pipeline
                </p>
              </div>
            );
          })}
        </div>
      </ReportPanel>
    </div>
  );
}

export function ConversionReport({ data }: { data: AnalyticsSnapshot }) {
  return (
    <div className="space-y-5">
      <KpiStrip
        items={[
          { label: "Entered pipeline", value: data.kpis.candidateCount },
          { label: "Reached hire", value: data.kpis.hiredCount },
          { label: "Hire rate", value: `${data.kpis.hireRate}%` },
          {
            label: "Offer stage",
            value: data.stageTotals.offered,
          },
        ]}
      />
      <ReportPanel
        title="Conversion funnel"
        description="Cumulative remaining from each stage onward"
      >
        {data.kpis.candidateCount === 0 ? (
          <EmptyReport
            title="No funnel data yet"
            description="Conversion appears once candidates move through your pipeline."
          />
        ) : (
          <FunnelSteps
            steps={data.conversionFunnel.map((s) => ({
              label: s.label,
              count: s.count,
              pct: s.pctOfTotal,
            }))}
          />
        )}
      </ReportPanel>
    </div>
  );
}

export function HiresReport({ data }: { data: AnalyticsSnapshot }) {
  return (
    <div className="space-y-5">
      <KpiStrip
        items={[
          { label: "Hires", value: data.kpis.hiredCount },
          {
            label: "Avg. time to hire",
            value:
              data.kpis.avgTimeToHireDays != null
                ? `${data.kpis.avgTimeToHireDays} days`
                : "—",
          },
          {
            label: "Hire rate",
            value: `${data.kpis.hireRate}%`,
          },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <ReportPanel title="Hires by department">
          {data.hiresByTeam.length === 0 ? (
            <EmptyReport
              title="No hires yet"
              description="Department breakdown will appear after candidates are marked hired."
            />
          ) : (
            <DonutChart
              segments={data.hiresByTeam.map((item, i) => ({
                label: item.label,
                value: item.value,
                color: ["var(--primary)", "#a78bfa", "#34d399", "#fb923c"][i % 4],
              }))}
            />
          )}
        </ReportPanel>
        <ReportPanel title="Hires by source">
          {data.hiresBySource.length === 0 ? (
            <EmptyReport
              title="No source data"
              description="Track application vs sourced hires as you fill roles."
            />
          ) : (
            <HorizontalBars data={data.hiresBySource} />
          )}
        </ReportPanel>
      </div>

      <ReportPanel
        title="All hires"
        description={`${data.hireRows.length} in selected period`}
        actions={
          <ExportCsvButton
            onClick={() =>
              exportCsv(
                "hires.csv",
                ["Candidate", "Job", "Source", "Time to hire (days)", "Hired at"],
                data.hireRows.map((r) => [
                  r.name,
                  r.jobTitle,
                  r.source,
                  r.timeToHireDays != null ? String(r.timeToHireDays) : "",
                  formatShortDate(r.hiredAt),
                ]),
              )
            }
          />
        }
      >
        {data.hireRows.length === 0 ? (
          <EmptyReport
            title="No hires in this period"
            description="Move candidates to Hired to populate this report."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-medium uppercase tracking-wider text-foreground/40">
                  <th className="pb-3 pr-4 font-medium">Candidate</th>
                  <th className="pb-3 pr-4 font-medium">Job</th>
                  <th className="pb-3 pr-4 font-medium">Source</th>
                  <th className="pb-3 pr-4 font-medium">Time to hire</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {data.hireRows.map((row) => (
                  <tr key={row.id} className="border-b border-border/70 last:border-0">
                    <td className="py-3 pr-4 font-medium text-foreground">{row.name}</td>
                    <td className="py-3 pr-4">
                      <Link
                        href={`/dashboard/jobs/${row.jobId}/analytics`}
                        className="text-primary hover:underline"
                      >
                        {row.jobTitle}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 capitalize text-foreground/60">{row.source}</td>
                    <td className="py-3 pr-4 tabular-nums text-foreground/70">
                      {row.timeToHireDays != null ? `${row.timeToHireDays}d` : "—"}
                    </td>
                    <td className="py-3 text-foreground/50">
                      {formatShortDate(row.hiredAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ReportPanel>
    </div>
  );
}

export function JobsReport({ data }: { data: AnalyticsSnapshot }) {
  const rows = data.jobRows;

  return (
    <div className="space-y-5">
      <KpiStrip
        items={[
          { label: "Total jobs", value: rows.length },
          {
            label: "Avg. apps / job",
            value:
              rows.length > 0
                ? (
                    rows.reduce((s, r) => s + r.applications, 0) / rows.length
                  ).toFixed(1)
                : "0",
          },
          {
            label: "Avg. conversion",
            value:
              rows.length > 0
                ? `${(
                    rows.reduce((s, r) => s + r.conversionRate, 0) / rows.length
                  ).toFixed(1)}%`
                : "0%",
          },
          {
            label: "Published",
            value: rows.filter((r) => r.status === "published").length,
          },
        ]}
      />

      <ReportPanel
        title="Jobs"
        description={`${rows.length} roles`}
        actions={
          <ExportCsvButton
            onClick={() =>
              exportCsv(
                "jobs-analytics.csv",
                [
                  "Job",
                  "Team",
                  "Status",
                  "Applications",
                  "Hired",
                  "Conversion %",
                  "Location",
                  "Recruiter",
                ],
                rows.map((r) => [
                  r.title,
                  r.team,
                  r.status,
                  String(r.applications),
                  String(r.hired),
                  String(r.conversionRate),
                  r.location,
                  r.recruiter,
                ]),
              )
            }
          />
        }
      >
        {rows.length === 0 ? (
          <EmptyReport
            title="No jobs yet"
            description="Create a job to start measuring applications and conversion."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-medium uppercase tracking-wider text-foreground/40">
                  <th className="pb-3 pr-4 font-medium">Job</th>
                  <th className="pb-3 pr-4 font-medium">Applications</th>
                  <th className="pb-3 pr-4 font-medium">Hired</th>
                  <th className="pb-3 pr-4 font-medium">Conversion</th>
                  <th className="pb-3 pr-4 font-medium">Recruiter</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-border/70 transition hover:bg-muted/40 last:border-0"
                  >
                    <td className="py-3 pr-4">
                      <Link
                        href={`/dashboard/jobs/${row.id}/analytics`}
                        className="font-medium text-foreground hover:text-primary"
                      >
                        {row.title}
                      </Link>
                      <p className="text-xs text-foreground/40">{row.team || "—"}</p>
                    </td>
                    <td className="py-3 pr-4 tabular-nums">{row.applications}</td>
                    <td className="py-3 pr-4 tabular-nums">{row.hired}</td>
                    <td className="py-3 pr-4 tabular-nums">{row.conversionRate}%</td>
                    <td className="py-3 pr-4 text-foreground/65">
                      {row.recruiter || "Unassigned"}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                          row.status === "published"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ReportPanel>
    </div>
  );
}

export function JobsOverviewReport({ data }: { data: AnalyticsSnapshot }) {
  return <JobsReport data={data} />;
}

export function EmployeesReport({ data }: { data: AnalyticsSnapshot }) {
  const top = data.activityRows.slice(0, 4);

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Most active</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {top.length === 0 ? (
            <div className="sm:col-span-2 xl:col-span-4">
              <EmptyReport
                title="No employee activity yet"
                description="Activity is attributed from job recruiters and applications in range."
              />
            </div>
          ) : (
            top.map((person) => (
              <div
                key={person.name}
                className="group surface-card rounded-2xl border border-border p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_12px_32px_-14px_rgba(var(--primary-shadow),0.28)]"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-content-center rounded-full bg-secondary text-sm font-bold text-primary transition-transform duration-300 group-hover:scale-105">
                    {person.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{person.name}</p>
                    <p className="text-xs text-foreground/45">
                      {person.total} total activity
                    </p>
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-muted/50 px-2 py-2 transition-colors group-hover:bg-primary/8">
                    <dt className="text-[10px] uppercase tracking-wide text-foreground/40">
                      Moves
                    </dt>
                    <dd className="text-sm font-semibold tabular-nums text-foreground">
                      {person.applications}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted/50 px-2 py-2 transition-colors group-hover:bg-primary/8">
                    <dt className="text-[10px] uppercase tracking-wide text-foreground/40">
                      Hires
                    </dt>
                    <dd className="text-sm font-semibold tabular-nums text-foreground">
                      {person.hired}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted/50 px-2 py-2 transition-colors group-hover:bg-primary/8">
                    <dt className="text-[10px] uppercase tracking-wide text-foreground/40">
                      Jobs
                    </dt>
                    <dd className="text-sm font-semibold tabular-nums text-foreground">
                      {person.jobs}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-center text-[11px] text-transparent transition-colors group-hover:text-foreground/45">
                  {person.sourced > 0
                    ? `${person.sourced} sourced · ${person.applications} applications`
                    : `${person.applications} applications attributed`}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      <ActivityTable data={data} />
    </div>
  );
}

export function ActivityReport({ data }: { data: AnalyticsSnapshot }) {
  return (
    <div className="space-y-5">
      <ReportPanel title="Activity mix" description="Applications attributed by recruiter">
        {data.activityRows.every((r) => r.total === 0) ? (
          <EmptyReport
            title="No activity yet"
            description="Assign recruiters on jobs to attribute pipeline activity."
          />
        ) : (
          <HorizontalBars
            data={data.activityRows
              .filter((r) => r.total > 0)
              .slice(0, 10)
              .map((r) => ({ label: r.name, value: r.total }))}
          />
        )}
      </ReportPanel>
      <ActivityTable data={data} />
    </div>
  );
}

function ActivityTable({ data }: { data: AnalyticsSnapshot }) {
  return (
    <ReportPanel
      title="Employees"
      description={`${data.activityRows.length} people`}
      actions={
        <ExportCsvButton
          onClick={() =>
            exportCsv(
              "employee-activity.csv",
              ["Name", "Jobs", "Applications", "Hires", "Sourced", "Total"],
              data.activityRows.map((r) => [
                r.name,
                String(r.jobs),
                String(r.applications),
                String(r.hired),
                String(r.sourced),
                String(r.total),
              ]),
            )
          }
        />
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs font-medium uppercase tracking-wider text-foreground/40">
              <th className="pb-3 pr-4 font-medium">Name</th>
              <th className="pb-3 pr-4 font-medium">Jobs</th>
              <th className="pb-3 pr-4 font-medium">Applications</th>
              <th className="pb-3 pr-4 font-medium">Hires</th>
              <th className="pb-3 pr-4 font-medium">Sourced</th>
              <th className="pb-3 font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.activityRows.map((row) => (
              <tr key={row.name} className="border-b border-border/70 last:border-0">
                <td className="py-3 pr-4 font-medium text-foreground">{row.name}</td>
                <td className="py-3 pr-4 tabular-nums text-foreground/70">{row.jobs}</td>
                <td className="py-3 pr-4 tabular-nums text-primary">{row.applications || "—"}</td>
                <td className="py-3 pr-4 tabular-nums text-foreground/70">
                  {row.hired || "—"}
                </td>
                <td className="py-3 pr-4 tabular-nums text-foreground/70">
                  {row.sourced || "—"}
                </td>
                <td className="py-3 tabular-nums font-semibold text-foreground">
                  {row.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ReportPanel>
  );
}

export function CareerSiteEmpty({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <ReportPanel title={title}>
      <EmptyReport title="Tracking not enabled yet" description={description} />
    </ReportPanel>
  );
}

export function RejectsEmpty() {
  return (
    <ReportPanel title="Reject reasons">
      <EmptyReport
        title="No reject reasons tracked"
        description="Rejection reason capture will power this report in a future update."
      />
    </ReportPanel>
  );
}

export function ReferralsReport({ data }: { data: AnalyticsSnapshot }) {
  const sourced = data.kpis.sourcedCount;

  return (
    <div className="space-y-5">
      <KpiStrip
        items={[
          { label: "Sourced candidates", value: sourced },
          {
            label: "Application channel",
            value: data.kpis.candidateCount - sourced,
          },
        ]}
      />
      {sourced === 0 ? (
        <ReportPanel title="Referrals & sourced">
          <EmptyReport
            title="No sourced candidates yet"
            description="Manually added candidates appear here as sourced activity. Dedicated referral tracking comes later."
          />
        </ReportPanel>
      ) : (
        <ReportPanel title="Source mix">
          <DonutChart
            segments={[
              {
                label: "Application",
                value: data.kpis.candidateCount - sourced,
                color: "var(--primary)",
              },
              { label: "Sourced", value: sourced, color: "#a78bfa" },
            ]}
          />
        </ReportPanel>
      )}
    </div>
  );
}
