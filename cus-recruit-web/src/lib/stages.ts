import type { CandidateStatus } from "@/models/candidate";

import type { PipelineCandidate } from "@/lib/types";

export const PIPELINE_STAGES = [
  { key: "applied" as const, label: "Applied", color: "bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300" },
  { key: "screening" as const, label: "Screening", color: "bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-300" },
  { key: "interview" as const, label: "Interview", color: "bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300" },
  { key: "offered" as const, label: "Offered", color: "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300" },
  { key: "hired" as const, label: "Hired", color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300" },
  { key: "on_hold" as const, label: "On Hold", color: "bg-slate-100 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300" },
  { key: "rejected" as const, label: "Rejected", color: "bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300" },
] as const;

/** Linear hiring flow — excludes parked (on hold) and closed (rejected) stages. */
export const PRIMARY_PIPELINE_STAGES = PIPELINE_STAGES.filter(
  (stage) => stage.key !== "on_hold" && stage.key !== "rejected",
);

export type PipelineStage = CandidateStatus;

export const STAGE_KEYS = PIPELINE_STAGES.map((stage) => stage.key);

export const AWAITING_REVIEW_STAGES: PipelineStage[] = ["applied", "screening"];

export function isExcludedFromActivePipeline(stage: string) {
  return stage === "hired" || stage === "rejected" || stage === "on_hold";
}

export function getNextPipelineStage(current: PipelineStage): PipelineStage | null {
  const index = PRIMARY_PIPELINE_STAGES.findIndex((stage) => stage.key === current);
  if (index < 0 || index >= PRIMARY_PIPELINE_STAGES.length - 1) return null;
  return PRIMARY_PIPELINE_STAGES[index + 1].key;
}

export function emptyStageCounts(): Record<PipelineStage, number> {
  return {
    applied: 0,
    screening: 0,
    interview: 0,
    offered: 0,
    hired: 0,
    on_hold: 0,
    rejected: 0,
  };
}

export function emptyCandidatesByStage(): Record<PipelineStage, PipelineCandidate[]> {
  return {
    applied: [],
    screening: [],
    interview: [],
    offered: [],
    hired: [],
    on_hold: [],
    rejected: [],
  };
}
