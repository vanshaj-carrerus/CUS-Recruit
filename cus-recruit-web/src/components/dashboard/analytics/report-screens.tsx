"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { exportCsv, type AnalyticsSnapshot } from "@/lib/analytics";
import { formatShortDate } from "@/lib/time";
import { CARD, Icon, initials, trendVs } from "@/components/dashboard/analytics/kit";
import { AreaTrend, DonutWithLegend } from "@/components/dashboard/analytics/viz";

/* ------------------------------------------------------------------ */
/* Shared bits                                                        */
/* ------------------------------------------------------------------ */

const SERIES = ["#7C4DFF", "#C4A1FF", "#38BDF8", "#FBBF24", "#6EE7B7", "#FB923C"];

const DEPT_CHIPS = [
  "bg-[#F1EBFF] text-[#8B5CF6] dark:bg-[#8B5CF6]/15 dark:text-[#C4B5FD]",
  "bg-[#E8F1FF] text-[#3B82F6] dark:bg-[#3B82F6]/15 dark:text-[#93C5FD]",
  "bg-[#FFEDEF] text-[#E5484D] dark:bg-[#E5484D]/15 dark:text-[#FDA4AF]",
  "bg-[#E7F8EE] text-[#16A34A] dark:bg-emerald-500/12 dark:text-emerald-400",
  "bg-[#FFF4E0] text-[#C77700] dark:bg-amber-500/12 dark:text-amber-400",
];

function chipFor(label: string) {
  let h = 0;
  for (const ch of label) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return DEPT_CHIPS[h % DEPT_CHIPS.length];
}

export function DeltaBadge({
  text,
  direction,
  goodWhenUp = true,
}: {
  text: string;
  direction: "up" | "down" | "flat";
  goodWhenUp?: boolean;
}) {
  if (direction === "flat") return null;
  const good = (direction === "up") === goodWhenUp;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
        good
          ? "bg-[#E7F8EE] text-[#16A34A] dark:bg-emerald-500/12 dark:text-emerald-400"
          : "bg-[#FFEDEF] text-[#E5484D] dark:bg-[#E5484D]/15 dark:text-[#FDA4AF]"
      }`}
    >
      {direction === "up" ? "↑" : "↓"} {text}
    </span>
  );
}

export function Kpi({
  label,
  value,
  badge,
  upper = false,
  valueClass = "text-[26px]",
}: {
  label: string;
  value: ReactNode;
  badge?: ReactNode;
  upper?: boolean;
  valueClass?: string;
}) {
  return (
    <div className={`${CARD} px-5 py-4`}>
      <p
        className={
          upper
            ? "text-[10px] font-semibold uppercase tracking-[0.08em] text-foreground/55"
            : "text-[12px] font-medium text-foreground/60"
        }
      >
        {label}
      </p>
      <div className="mt-2 flex items-center gap-2">
        <p className={`${valueClass} font-bold leading-none tracking-tight text-foreground tabular-nums`}>
          {value}
        </p>
        {badge}
      </div>
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 className="text-[14px] font-bold text-foreground">{title}</h3>
        {description ? (
          <p className="mt-0.5 text-[11px] text-foreground/45">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

function OutlineExport({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#C9B5FF] bg-surface px-3 text-[12px] font-semibold text-[#9365FF] transition hover:bg-[#F5F3FE] dark:border-[#9365FF]/50 dark:hover:bg-[#9365FF]/10"
    >
      <Icon name="download" className="h-3.5 w-3.5" />
      Export CSV
    </button>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="grid h-7 w-7 shrink-0 place-content-center rounded-full bg-[#EEEAFD] text-[10px] font-bold text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
      {initials(name)}
    </span>
  );
}

export function EmptyBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex h-full min-h-[200px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-[#FAFAFD] px-6 py-10 text-center dark:bg-white/[0.02]">
      <span className="grid h-10 w-10 place-content-center rounded-xl bg-[#EEEAFD] text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
        <Icon name="chart" className="h-4 w-4" />
      </span>
      <p className="mt-3 text-[13px] font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-[320px] text-[11px] text-foreground/50">{text}</p>
    </div>
  );
}

function rate(part: number, total: number) {
  return total > 0 ? Math.round((part / total) * 1000) / 10 : 0;
}

function pointDelta(current: number, previous: number) {
  const d = Math.round((current - previous) * 10) / 10;
  return {
    text: `${d > 0 ? "+" : ""}${d}%`,
    direction: (d > 0 ? "up" : d < 0 ? "down" : "flat") as "up" | "down" | "flat",
  };
}

const TH = "px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground/55";

/* ------------------------------------------------------------------ */
/* Hires                                                              */
/* ------------------------------------------------------------------ */

export function HiresScreen({ data }: { data: AnalyticsSnapshot }) {
  const { kpis, previous } = data;
  const hireRate = rate(kpis.hiredCount, kpis.candidateCount);
  const jobsById = new Map(data.jobs.map((j) => [j.id, j]));
  const deptMax = Math.max(...data.hiresByTeam.map((d) => d.value), 1);

  const sourceLabel = (s: string) => (s === "manual" ? "Added manually" : "Career site");
  const sources = data.hiresBySource.map((s, i) => ({
    label: s.label === "Sourced" ? "Added manually" : "Career site",
    value: s.value,
    color: SERIES[i % SERIES.length],
  }));

  const rows = data.hireRows.map((r) => ({
    ...r,
    department: jobsById.get(r.jobId)?.team?.trim() || "General",
  }));

  const onExport = () =>
    exportCsv(
      "hires.csv",
      ["Candidate", "Role", "Department", "Source", "Time to hire (days)", "Hired on"],
      rows.map((r) => [
        r.name,
        r.jobTitle,
        r.department,
        sourceLabel(r.source),
        r.timeToHireDays != null ? String(r.timeToHireDays) : "",
        formatShortDate(r.hiredAt),
      ]),
    );

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        <Kpi
          label="Total Hires"
          value={kpis.hiredCount}
          badge={<DeltaBadge {...trendVs(kpis.hiredCount, previous.hiredCount)} />}
        />
        <Kpi
          label="Avg. Time to Hire"
          value={kpis.avgTimeToHireDays != null ? `${kpis.avgTimeToHireDays} days` : "—"}
        />
        <Kpi
          label="Hire Rate"
          value={`${hireRate}%`}
          badge={
            <DeltaBadge {...pointDelta(hireRate, rate(previous.hiredCount, previous.candidateCount))} />
          }
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={`${CARD} p-6`}>
          <CardHeader
            title="Hires by Department"
            description="Number of hires across different departments"
          />
          {data.hiresByTeam.length === 0 ? (
            <div className="mt-5">
              <EmptyBlock title="No hires yet" text="Move candidates to Hired to see the department split." />
            </div>
          ) : (
            <ul className="mt-6 space-y-4">
              {data.hiresByTeam.map((d) => (
                <li key={d.label} className="grid grid-cols-[110px_1fr_28px] items-center gap-3 text-[12px]">
                  <span className="truncate text-foreground/70">{d.label}</span>
                  <span className="h-[7px] rounded-full bg-[#F1EEFB] dark:bg-white/8">
                    <span
                      className="block h-full rounded-full bg-[#8B5CF6]"
                      style={{ width: `${(d.value / deptMax) * 100}%` }}
                    />
                  </span>
                  <span className="text-right font-bold text-foreground tabular-nums">{d.value}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={`${CARD} p-6`}>
          <CardHeader
            title="Hires by Source"
            description="Where your hired candidates are coming from"
          />
          <div className="mt-4">
            {sources.length === 0 ? (
              <EmptyBlock title="No source data" text="Sources appear once candidates are hired." />
            ) : (
              <DonutWithLegend
                showCounts
                centerValue={String(kpis.hiredCount)}
                centerLabel="Total Hires"
                segments={sources}
              />
            )}
          </div>
        </section>
      </div>

      <section className={`${CARD} overflow-hidden`}>
        <div className="px-6 py-5">
          <CardHeader
            title="All Hires"
            description="List of candidates who were hired in the selected period"
            action={<OutlineExport onClick={onExport} />}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[12px]">
            <thead className="bg-[#F7F7FA] dark:bg-white/[0.03]">
              <tr>
                <th className={`${TH} pl-6`}>Candidate</th>
                <th className={TH}>Role</th>
                <th className={TH}>Department</th>
                <th className={TH}>Source</th>
                <th className={TH}>Time to Hire</th>
                <th className={`${TH} pr-6`}>Hired On</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-foreground/45">
                    No hires in this period.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="py-3.5 pl-6 pr-4">
                      <span className="flex items-center gap-2.5">
                        <Avatar name={r.name} />
                        <span className="font-semibold text-foreground">{r.name}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link href={`/dashboard/jobs/${r.jobId}/analytics`} className="text-foreground/75 hover:text-[#9365FF]">
                        {r.jobTitle}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${chipFor(r.department)}`}>
                        {r.department}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-foreground/75">{sourceLabel(r.source)}</td>
                    <td className="px-4 py-3.5 text-foreground/75 tabular-nums">
                      {r.timeToHireDays != null ? `${r.timeToHireDays} days` : "—"}
                    </td>
                    <td className="py-3.5 pl-4 pr-6 text-foreground/60">{formatShortDate(r.hiredAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Jobs overview                                                      */
/* ------------------------------------------------------------------ */

export function JobsOverviewScreen({ data }: { data: AnalyticsSnapshot }) {
  const rows = data.jobRows;
  const totalApps = rows.reduce((s, r) => s + r.applications, 0);
  const avgApps = rows.length ? (totalApps / rows.length).toFixed(1) : "0.0";
  const avgConv = rows.length
    ? (rows.reduce((s, r) => s + r.conversionRate, 0) / rows.length).toFixed(1)
    : "0.0";

  const onExport = () =>
    exportCsv(
      "jobs-overview.csv",
      ["Job", "Department", "Applications", "Hired", "Conversion %", "Recruiter", "Status"],
      rows.map((r) => [
        r.title,
        r.team,
        String(r.applications),
        String(r.hired),
        String(r.conversionRate),
        r.recruiter,
        r.status,
      ]),
    );

  const circle = "inline-grid h-6 min-w-6 place-content-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums";

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Total Jobs" value={rows.length} />
        <Kpi label="Avg. Apps / Job" value={avgApps} />
        <Kpi label="Avg. Conversion" value={`${avgConv}%`} />
        <Kpi label="Published" value={rows.filter((r) => r.status === "published").length} />
      </div>

      <section className={`${CARD} p-6`}>
        <CardHeader
          title="Jobs"
          description={`${rows.length} role${rows.length === 1 ? "" : "s"} • Track performance for all your job postings.`}
          action={<OutlineExport onClick={onExport} />}
        />
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[12px]">
            <thead className="bg-[#F7F7FA] dark:bg-white/[0.03]">
              <tr>
                <th className={`${TH} rounded-l-lg`}>Job</th>
                <th className={`${TH} text-center`}>Applications</th>
                <th className={`${TH} text-center`}>Hired</th>
                <th className={`${TH} text-center`}>Conversion</th>
                <th className={TH}>Recruiter</th>
                <th className={`${TH} rounded-r-lg text-center`}>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-foreground/45">
                    No jobs yet.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-4">
                      <span className="flex items-center gap-3">
                        <span className="grid h-8 w-8 shrink-0 place-content-center rounded-lg bg-[#EEEAFD] text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
                          <Icon name="briefcase" className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <Link
                            href={`/dashboard/jobs/${r.id}/analytics`}
                            className="block truncate font-semibold text-foreground hover:text-[#9365FF]"
                          >
                            {r.title}
                          </Link>
                          <span className="block text-[11px] text-foreground/45">{r.team || "General"}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className={`${circle} bg-[#EEEAFD] text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]`}>
                        {r.applications}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className={`${circle} bg-[#F1F1F5] text-foreground/70 dark:bg-white/8`}>
                        {r.hired}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="rounded-full bg-[#EEEAFD] px-2.5 py-1 text-[10px] font-semibold text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
                        {r.conversionRate}%
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="flex items-center gap-2">
                        <Avatar name={r.recruiter || "Unassigned"} />
                        <span className="text-foreground/75">{r.recruiter || "Unassigned"}</span>
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      {r.status === "published" ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF0CF] bg-[#E7F8EE] px-2.5 py-1 text-[10px] font-semibold text-[#16A34A] dark:border-emerald-500/30 dark:bg-emerald-500/12 dark:text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE2B3] bg-[#FFF4E0] px-2.5 py-1 text-[10px] font-semibold text-[#C77700] dark:border-amber-500/30 dark:bg-amber-500/12 dark:text-amber-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          Draft
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reject reasons                                                     */
/* ------------------------------------------------------------------ */

export function RejectReasonsScreen({ data }: { data: AnalyticsSnapshot }) {
  const rejected = data.stageTotals.rejected;
  const rejectionRate = rate(rejected, data.kpis.candidateCount);

  // Weekly rejection counts — the same shape as the "Reason-wise Trend" chart.
  const weekly: { label: string; value: number }[] = [];
  for (let i = 0; i < data.timeline.length; i += 7) {
    const chunk = data.timeline.slice(i, i + 7);
    weekly.push({
      label: chunk[0].label,
      value: chunk.reduce((s, d) => s + d.byStage.rejected, 0),
    });
  }
  const trend = weekly.length >= 2 ? weekly : data.timeline.map((d) => ({ label: d.label, value: d.byStage.rejected }));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          upper
          label="Total Rejections"
          value={rejected}
          badge={
            <DeltaBadge goodWhenUp={false} {...trendVs(rejected, data.previous.rejectedCount)} />
          }
        />
        <Kpi upper label="Unique Reasons" value="—" />
        <Kpi upper label="Top Reason" value="Not tracked" valueClass="text-[20px]" />
        <Kpi upper label="Rejection Rate" value={`${rejectionRate}%`} />
      </div>

      <section className={`${CARD} p-6`}>
        <CardHeader
          title="Rejections by Reason"
          description="Breakdown of rejection reasons for the selected period."
        />
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.15fr]">
          <EmptyBlock
            title="No reasons recorded yet"
            text={`${rejected} candidate${rejected === 1 ? " was" : "s were"} rejected in this period, but a reason isn't captured when rejecting. Once reasons are recorded, the breakdown will appear here.`}
          />
          <div className="rounded-xl border border-border bg-[#FAFAFD] p-5 dark:bg-white/[0.02]">
            <h4 className="mb-4 text-[13px] font-bold text-foreground">Rejections Trend</h4>
            <AreaTrend
              values={trend.map((t) => t.value)}
              labels={trend.map((t) => t.label)}
              unit="rejections"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
