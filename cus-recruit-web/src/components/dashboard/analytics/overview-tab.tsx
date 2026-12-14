"use client";

import type { AnalyticsSnapshot, DateRangeKey } from "@/lib/analytics";
import { PIPELINE_STAGES } from "@/lib/stages";
import {
  CARD,
  MiniBars,
  MiniWave,
  RangeDropdown,
  StatCard,
  TrendLine,
  trendVs,
} from "@/components/dashboard/analytics/kit";
import { AreaTrend, DonutWithLegend, LabelledBars } from "@/components/dashboard/analytics/viz";

export const STAGE_COLORS: Record<string, string> = {
  applied: "#38BDF8",
  screening: "#FB923C",
  interview: "#B07CF8",
  offered: "#FACC15",
  hired: "#34D399",
  on_hold: "#CBD5E1",
  rejected: "#F87171",
};

function rate(hired: number, total: number) {
  return total > 0 ? Math.round((hired / total) * 1000) / 10 : 0;
}

export function OverviewTab({
  data,
  range,
  onRangeChange,
}: {
  data: AnalyticsSnapshot;
  range: DateRangeKey;
  onRangeChange: (r: DateRangeKey) => void;
}) {
  const { kpis, previous } = data;
  const applications = kpis.candidateCount - kpis.sourcedCount;
  const prevApplications = previous.candidateCount - previous.sourcedCount;
  const hireRate = rate(kpis.hiredCount, kpis.candidateCount);
  const prevHireRate = rate(previous.hiredCount, previous.candidateCount);
  const hireRateDelta = Math.round((hireRate - prevHireRate) * 10) / 10;

  const topRoles = [...data.jobRows]
    .sort((a, b) => b.applications - a.applications)
    .slice(0, 6);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[18px] font-bold tracking-tight text-foreground">Overview</h2>
        <RangeDropdown value={range} onChange={onRangeChange} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Candidates"
          value={kpis.candidateCount.toLocaleString()}
          visual={<MiniBars muted={kpis.candidateCount === 0} />}
          footer={
            <TrendLine
              trend={trendVs(kpis.candidateCount, previous.candidateCount)}
              suffix="from last period"
            />
          }
        />
        <StatCard
          label="Applications"
          value={applications.toLocaleString()}
          visual={<MiniBars muted={applications === 0} />}
          footer={
            <TrendLine trend={trendVs(applications, prevApplications)} suffix="from last period" />
          }
        />
        <StatCard
          label="Sourced Candidates"
          value={kpis.sourcedCount.toLocaleString()}
          visual={<MiniBars muted={kpis.sourcedCount === 0} />}
          footer={
            <TrendLine
              trend={trendVs(kpis.sourcedCount, previous.sourcedCount)}
              suffix="from last period"
            />
          }
        />
        <StatCard
          label="Hire Rate"
          value={`${hireRate}%`}
          visual={<MiniWave />}
          footer={
            <TrendLine
              trend={{
                text: `${hireRateDelta > 0 ? "+" : ""}${hireRateDelta}%`,
                direction: hireRateDelta > 0 ? "up" : hireRateDelta < 0 ? "down" : "flat",
              }}
              suffix="from last period"
            />
          }
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <section className={`${CARD} p-6`}>
          <h3 className="mb-5 text-[14px] font-bold text-foreground">Candidates Over Time</h3>
          <AreaTrend
            values={data.timeline.map((d) => d.applications)}
            labels={data.timeline.map((d) => d.label)}
            unit="candidates"
          />
        </section>

        <section className={`${CARD} flex flex-col p-6`}>
          <h3 className="text-[14px] font-bold text-foreground">Candidates by Stage</h3>
          <div className="flex flex-1 items-center py-6">
            <DonutWithLegend
              centerValue={kpis.candidateCount.toLocaleString()}
              centerLabel="Candidates"
              segments={PIPELINE_STAGES.map((s) => ({
                label: s.label,
                value: data.stageTotals[s.key],
                color: STAGE_COLORS[s.key],
              }))}
            />
          </div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={`${CARD} p-6`}>
          <h3 className="text-[14px] font-bold text-foreground">Stage volumes</h3>
          <p className="mb-6 mt-0.5 text-[11px] text-foreground/45">Candidates per stage</p>
          <LabelledBars
            unit="candidates"
            rows={PIPELINE_STAGES.map((s) => ({ label: s.label, value: data.stageTotals[s.key] }))}
          />
        </section>

        <section className={`${CARD} p-6`}>
          <h3 className="mb-6 text-[14px] font-bold text-foreground">Top roles by applications</h3>
          {topRoles.length === 0 ? (
            <p className="text-[12px] text-foreground/45">No roles yet.</p>
          ) : (
            <LabelledBars
              unit="applications"
              rows={topRoles.map((j) => ({ label: j.title, value: j.applications }))}
            />
          )}
        </section>
      </div>
    </div>
  );
}
