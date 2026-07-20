import type { CandidateStatus } from "@/models/candidate";

export const PIPELINE_STAGES = [
  { key: "applied" as const, label: "Applied", color: "bg-sky-100 text-sky-600" },
  { key: "screening" as const, label: "Screening", color: "bg-orange-100 text-orange-600" },
  { key: "interview" as const, label: "Interview", color: "bg-violet-100 text-violet-600" },
  { key: "offered" as const, label: "Offered", color: "bg-amber-100 text-amber-600" },
  { key: "hired" as const, label: "Hired", color: "bg-emerald-100 text-emerald-600" },
];

export type PipelineStage = CandidateStatus;

export const STAGE_KEYS = PIPELINE_STAGES.map((stage) => stage.key);

export function emptyStageCounts(): Record<PipelineStage, number> {
  return {
    applied: 0,
    screening: 0,
    interview: 0,
    offered: 0,
    hired: 0,
    rejected: 0,
  };
}

import type { PipelineCandidate } from "@/lib/types";

export function emptyCandidatesByStage(): Record<PipelineStage, PipelineCandidate[]> {
  return {
    applied: [],
    screening: [],
    interview: [],
    offered: [],
    hired: [],
    rejected: [],
  };
}
