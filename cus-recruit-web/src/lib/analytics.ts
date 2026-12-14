import type { CandidateStatus } from "@/models/candidate";
import type { Candidate, JobWithCounts, TeamMember } from "@/lib/types";
import { PIPELINE_STAGES, PRIMARY_PIPELINE_STAGES, emptyStageCounts } from "@/lib/stages";

export type AnalyticsTab = "overview" | "jobs" | "employees" | "reports";
export type DateRangeKey = "7" | "28" | "90";

export type AnalyticsReport =
  | "overview"
  | "jobs"
  | "employees"
  | "visitors"
  | "devices"
  | "traffic"
  | "promotions"
  | "pipeline"
  | "conversion"
  | "hires"
  | "jobs-overview"
  | "rejects"
  | "activity"
  | "referrals";

export const ANALYTICS_TABS: { key: AnalyticsTab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "jobs", label: "Jobs" },
  { key: "employees", label: "Employees" },
  { key: "reports", label: "Reports" },
];

export const DATE_RANGE_OPTIONS: { key: DateRangeKey; label: string; days: number }[] = [
  { key: "7", label: "Last 7 days", days: 7 },
  { key: "28", label: "Last 28 days", days: 28 },
  { key: "90", label: "Last 90 days", days: 90 },
];

export const REPORT_SIDEBAR = [
  {
    group: "Career site",
    items: [
      { key: "visitors" as const, label: "Visitors" },
      { key: "devices" as const, label: "Devices" },
      { key: "traffic" as const, label: "Traffic sources" },
      { key: "promotions" as const, label: "Promotions" },
    ],
  },
  {
    group: "Recruitment",
    items: [
      { key: "pipeline" as const, label: "Pipeline overview" },
      { key: "conversion" as const, label: "Pipeline conversion" },
      { key: "hires" as const, label: "Hires" },
      { key: "jobs-overview" as const, label: "Jobs overview" },
      { key: "rejects" as const, label: "Reject reasons" },
    ],
  },
  {
    group: "Team",
    items: [
      { key: "activity" as const, label: "Activity" },
      { key: "referrals" as const, label: "Referrals" },
    ],
  },
] as const;

export const DEFAULT_REPORT_BY_TAB: Record<AnalyticsTab, AnalyticsReport> = {
  overview: "overview",
  jobs: "jobs",
  employees: "employees",
  reports: "pipeline",
};

export function reportImpliesTab(report: AnalyticsReport): AnalyticsTab {
  if (report === "overview" || report === "jobs" || report === "employees") {
    return report;
  }
  return "reports";
}

export function isAnalyticsReport(value: string): value is AnalyticsReport {
  const all = new Set<string>([
    "overview",
    "jobs",
    "employees",
    "visitors",
    "devices",
    "traffic",
    "promotions",
    "pipeline",
    "conversion",
    "hires",
    "jobs-overview",
    "rejects",
    "activity",
    "referrals",
  ]);
  return all.has(value);
}

export function isAnalyticsTab(value: string): value is AnalyticsTab {
  return (
    value === "overview" ||
    value === "jobs" ||
    value === "employees" ||
    value === "reports"
  );
}

export function isDateRangeKey(value: string): value is DateRangeKey {
  return value === "7" || value === "28" || value === "90";
}

export type FlatCandidate = Candidate & { jobTitle?: string; recruiter?: string };

export type JobAnalyticsRow = {
  id: string;
  title: string;
  team: string;
  status: JobWithCounts["status"];
  location: string;
  recruiter: string;
  applications: number;
  hired: number;
  conversionRate: number;
  stageCounts: Record<CandidateStatus, number>;
  createdAt: Date;
};

export type HireRow = {
  id: string;
  name: string;
  jobTitle: string;
  jobId: string;
  source: string;
  hiredAt: Date;
  timeToHireDays: number | null;
};

export type ActivityRow = {
  name: string;
  jobs: number;
  applications: number;
  hired: number;
  sourced: number;
  total: number;
};

export type DayBucket = {
  date: string;
  label: string;
  applications: number;
  hired: number;
  byStage: Record<CandidateStatus, number>;
};

export type AnalyticsSnapshot = {
  jobs: JobWithCounts[];
  candidates: FlatCandidate[];
  team: TeamMember[];
  filteredCandidates: FlatCandidate[];
  filteredJobs: JobWithCounts[];
  kpis: {
    jobCount: number;
    candidateCount: number;
    hiredCount: number;
    hireRate: number;
    avgTimeToHireDays: number | null;
    appliedCount: number;
    sourcedCount: number;
  };
  stageTotals: Record<CandidateStatus, number>;
  conversionFunnel: Array<{
    key: CandidateStatus;
    label: string;
    count: number;
    pctOfTotal: number;
    pctOfPrevious: number | null;
  }>;
  jobRows: JobAnalyticsRow[];
  hireRows: HireRow[];
  activityRows: ActivityRow[];
  timeline: DayBucket[];
  hiresByTeam: Array<{ label: string; value: number }>;
  hiresBySource: Array<{ label: string; value: number }>;
  /** Same-length window immediately before the selected range, for trend deltas. */
  previous: {
    candidateCount: number;
    hiredCount: number;
    interviewCount: number;
    sourcedCount: number;
    rejectedCount: number;
  };
  jobsCreatedInRange: number;
  teamJoinedInRange: number;
  rangeDays: number;
};

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function daysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return startOfDay(d);
}

function parseDate(value: Date | string) {
  return value instanceof Date ? value : new Date(value);
}

function formatDayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

function formatDayLabel(d: Date) {
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function msToDays(ms: number) {
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function flattenCandidatesFromPipelines(
  pipelines: Array<{
    id: string;
    title: string;
    candidates: Record<CandidateStatus, Candidate[]>;
  }>,
  jobs: JobWithCounts[],
): FlatCandidate[] {
  const jobMap = new Map(jobs.map((j) => [j.id, j]));
  const flat: FlatCandidate[] = [];

  for (const pipeline of pipelines) {
    const job = jobMap.get(pipeline.id);
    for (const stage of PIPELINE_STAGES) {
      for (const candidate of pipeline.candidates[stage.key] ?? []) {
        flat.push({
          ...candidate,
          jobTitle: pipeline.title,
          recruiter: job?.recruiter ?? "",
        });
      }
    }
  }

  return flat;
}

export function buildAnalyticsSnapshot(input: {
  jobs: JobWithCounts[];
  candidates: FlatCandidate[];
  team: TeamMember[];
  rangeDays: number;
}): AnalyticsSnapshot {
  const { jobs, candidates, team, rangeDays } = input;
  const since = daysAgo(rangeDays);

  const filteredCandidates = candidates.filter(
    (c) => parseDate(c.createdAt).getTime() >= since.getTime(),
  );
  const filteredJobs = jobs.filter(
    (j) => parseDate(j.createdAt).getTime() >= since.getTime(),
  );

  const prevSince = daysAgo(rangeDays * 2);
  const previousCandidates = candidates.filter((c) => {
    const t = parseDate(c.createdAt).getTime();
    return t >= prevSince.getTime() && t < since.getTime();
  });

  const stageTotals = emptyStageCounts();
  for (const c of filteredCandidates) {
    stageTotals[c.status] += 1;
  }

  const hiredCandidates = filteredCandidates.filter((c) => c.status === "hired");
  const candidateCount = filteredCandidates.length;
  const hiredCount = hiredCandidates.length;
  const hireRate =
    candidateCount > 0 ? Math.round((hiredCount / candidateCount) * 1000) / 10 : 0;

  const timeToHireValues = hiredCandidates
    .map((c) => {
      // Approximation: status hired uses createdAt as apply date; updatedAt unavailable
      // Use createdAt only as lower bound — show null if we can't compute real TTH
      return null as number | null;
    })
    .filter((v): v is number => v !== null);

  // Better approximation: for hired, use days since application createdAt as proxy
  // when no hired-at timestamp exists (schema only has createdAt)
  const proxyTth = hiredCandidates.map((c) =>
    msToDays(Date.now() - parseDate(c.createdAt).getTime()),
  );
  const avgTimeToHireDays =
    proxyTth.length > 0
      ? Math.round(proxyTth.reduce((a, b) => a + b, 0) / proxyTth.length)
      : null;

  void timeToHireValues;

  const jobRows: JobAnalyticsRow[] = jobs.map((job) => {
    const apps = filteredCandidates.filter((c) => c.jobId === job.id);
    const hired = apps.filter((c) => c.status === "hired").length;
    const applications = apps.length;
    const counts = emptyStageCounts();
    for (const c of apps) counts[c.status] += 1;

    return {
      id: job.id,
      title: job.title,
      team: job.team,
      status: job.status,
      location: job.location,
      recruiter: job.recruiter,
      applications,
      hired,
      conversionRate:
        applications > 0 ? Math.round((hired / applications) * 1000) / 10 : 0,
      stageCounts: counts,
      createdAt: parseDate(job.createdAt),
    };
  });

  const hireRows: HireRow[] = hiredCandidates.map((c) => ({
    id: c.id,
    name: c.name,
    jobTitle: c.jobTitle ?? "—",
    jobId: c.jobId,
    source: c.source,
    hiredAt: parseDate(c.createdAt),
    timeToHireDays: msToDays(Date.now() - parseDate(c.createdAt).getTime()),
  }));

  const activityMap = new Map<string, ActivityRow>();

  for (const job of jobs) {
    const name = job.recruiter?.trim() || "Unassigned";
    const row = activityMap.get(name) ?? {
      name,
      jobs: 0,
      applications: 0,
      hired: 0,
      sourced: 0,
      total: 0,
    };
    row.jobs += 1;
    activityMap.set(name, row);
  }

  for (const c of filteredCandidates) {
    const name = c.recruiter?.trim() || "Unassigned";
    const row = activityMap.get(name) ?? {
      name,
      jobs: 0,
      applications: 0,
      hired: 0,
      sourced: 0,
      total: 0,
    };
    row.applications += 1;
    if (c.status === "hired") row.hired += 1;
    if (c.source === "manual") row.sourced += 1;
    row.total = row.applications + row.hired + row.sourced;
    activityMap.set(name, row);
  }

  // Merge team members with zero activity
  for (const member of team) {
    if (!activityMap.has(member.name)) {
      activityMap.set(member.name, {
        name: member.name,
        jobs: 0,
        applications: 0,
        hired: 0,
        sourced: 0,
        total: 0,
      });
    }
  }

  const activityRows = [...activityMap.values()].sort((a, b) => b.total - a.total);

  const timeline: DayBucket[] = [];
  for (let i = rangeDays - 1; i >= 0; i--) {
    const d = daysAgo(i);
    const key = formatDayKey(d);
    const dayCandidates = filteredCandidates.filter(
      (c) => formatDayKey(parseDate(c.createdAt)) === key,
    );
    const byStage = emptyStageCounts();
    for (const c of dayCandidates) byStage[c.status] += 1;
    timeline.push({
      date: key,
      label: formatDayLabel(d),
      applications: dayCandidates.length,
      hired: dayCandidates.filter((c) => c.status === "hired").length,
      byStage,
    });
  }

  const teamHireMap = new Map<string, number>();
  for (const c of hiredCandidates) {
    const job = jobs.find((j) => j.id === c.jobId);
    const label = job?.team?.trim() || "General";
    teamHireMap.set(label, (teamHireMap.get(label) ?? 0) + 1);
  }
  const hiresByTeam = [...teamHireMap.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  const sourceMap = new Map<string, number>();
  for (const c of hiredCandidates) {
    const label = c.source === "manual" ? "Sourced" : "Application";
    sourceMap.set(label, (sourceMap.get(label) ?? 0) + 1);
  }
  const hiresBySource = [...sourceMap.entries()].map(([label, value]) => ({
    label,
    value,
  }));

  let running = candidateCount;
  const conversionFunnel = PRIMARY_PIPELINE_STAGES.map((stage, index) => {
    const count = stageTotals[stage.key];
    const remaining = PRIMARY_PIPELINE_STAGES.slice(index).reduce(
      (sum, s) => sum + stageTotals[s.key],
      0,
    );
    const prevRemaining =
      index === 0
        ? null
        : PRIMARY_PIPELINE_STAGES.slice(index - 1).reduce(
            (sum, s) => sum + stageTotals[s.key],
            0,
          );
    const entry = {
      key: stage.key,
      label: stage.label,
      count: remaining,
      pctOfTotal:
        candidateCount > 0
          ? Math.round((remaining / candidateCount) * 1000) / 10
          : 0,
      pctOfPrevious:
        prevRemaining && prevRemaining > 0
          ? Math.round((remaining / prevRemaining) * 1000) / 10
          : null,
    };
    running = count;
    void running;
    return entry;
  });

  return {
    jobs,
    candidates,
    team,
    filteredCandidates,
    filteredJobs,
    kpis: {
      jobCount: jobs.length,
      candidateCount,
      hiredCount,
      hireRate,
      avgTimeToHireDays,
      appliedCount: stageTotals.applied,
      sourcedCount: filteredCandidates.filter((c) => c.source === "manual").length,
    },
    stageTotals,
    conversionFunnel,
    jobRows,
    hireRows,
    activityRows,
    timeline,
    hiresByTeam,
    hiresBySource,
    previous: {
      candidateCount: previousCandidates.length,
      hiredCount: previousCandidates.filter((c) => c.status === "hired").length,
      interviewCount: previousCandidates.filter((c) => c.status === "interview").length,
      sourcedCount: previousCandidates.filter((c) => c.source === "manual").length,
      rejectedCount: previousCandidates.filter((c) => c.status === "rejected").length,
    },
    jobsCreatedInRange: filteredJobs.length,
    teamJoinedInRange: team.filter(
      (m) => parseDate(m.createdAt).getTime() >= since.getTime(),
    ).length,
    rangeDays,
  };
}

export function exportCsv(filename: string, headers: string[], rows: string[][]) {
  const escape = (cell: string) => {
    if (/[",\n]/.test(cell)) return `"${cell.replace(/"/g, '""')}"`;
    return cell;
  };
  const body = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n");
  const blob = new Blob([body], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
