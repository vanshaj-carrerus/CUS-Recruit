import { connectToDatabase } from "@/lib/mongodb";
import { CandidateModel } from "@/models/candidate";
import { JobModel } from "@/models/job";

import { generateJson } from "./engine";
import {
  buildMatchScorePrompt,
  normalizeMatchScoreResult,
  type MatchScorePromptInput,
} from "./prompts/match-score";
import { AiBusyError } from "./types";

export type MatchScoreResult = {
  matchScore: number;
  matchScoreReason: string;
  rating: number;
  source: "ai" | "heuristic";
};

function ratingFromMatchScore(score: number) {
  return Math.max(0, Math.min(5, Math.round(score / 20)));
}

function heuristicMatchScore(input: MatchScorePromptInput): MatchScoreResult {
  const tags = new Set(
    (input.job.requirementTags ?? []).map((tag) => tag.toLowerCase().trim()).filter(Boolean),
  );
  const haystack = [
    input.candidate.coverLetter ?? "",
    ...(input.candidate.tags ?? []),
    input.candidate.education ?? "",
    JSON.stringify(input.candidate.screeningAnswers ?? {}),
  ]
    .join(" ")
    .toLowerCase();

  let overlap = 0;
  for (const tag of tags) {
    if (tag && haystack.includes(tag)) overlap += 1;
  }

  let score = 42;
  if (tags.size > 0) {
    score += Math.round((overlap / tags.size) * 28);
  }
  if (input.candidate.resumeUrl) score += 12;
  if (input.candidate.coverLetter?.trim()) score += 6;
  if (input.candidate.yearsExperience != null && input.candidate.yearsExperience > 0) {
    score += Math.min(12, Math.round(input.candidate.yearsExperience));
  }
  if (input.candidate.education?.trim()) score += 4;
  if (input.candidate.linkedinUrl?.trim()) score += 3;

  const matchScore = Math.max(15, Math.min(88, score));
  return {
    matchScore,
    matchScoreReason:
      tags.size > 0
        ? `Estimated fit from profile signals (${overlap}/${tags.size} requirement tags matched).`
        : "Estimated fit from available application details.",
    rating: ratingFromMatchScore(matchScore),
    source: "heuristic",
  };
}

function toPromptInput(
  job: {
    title: string;
    description?: string;
    team?: string;
    location?: string;
    workType?: string;
    employmentType?: string;
    salaryRange?: string;
    requirementTags?: string[];
  },
  candidate: {
    name: string;
    email?: string;
    yearsExperience?: number | null;
    education?: string;
    expectedSalary?: number | null;
    salaryCurrency?: string;
    salaryPeriod?: string;
    preferredLocations?: string[];
    linkedinUrl?: string;
    coverLetter?: string;
    tags?: string[];
    resumeUrl?: string;
    screeningAnswers?: Record<string, unknown>;
  },
): MatchScorePromptInput {
  return {
    job: {
      title: job.title,
      description: job.description ?? "",
      team: job.team,
      location: job.location,
      workType: job.workType,
      employmentType: job.employmentType,
      salaryRange: job.salaryRange,
      requirementTags: job.requirementTags ?? [],
    },
    candidate: {
      name: candidate.name,
      email: candidate.email,
      yearsExperience: candidate.yearsExperience ?? null,
      education: candidate.education,
      expectedSalary: candidate.expectedSalary ?? null,
      salaryCurrency: candidate.salaryCurrency,
      salaryPeriod: candidate.salaryPeriod,
      preferredLocations: candidate.preferredLocations ?? [],
      linkedinUrl: candidate.linkedinUrl,
      coverLetter: candidate.coverLetter,
      tags: candidate.tags ?? [],
      resumeUrl: candidate.resumeUrl,
      screeningAnswers: candidate.screeningAnswers ?? {},
    },
  };
}

export async function computeCandidateMatchScore(
  job: Parameters<typeof toPromptInput>[0],
  candidate: Parameters<typeof toPromptInput>[1],
): Promise<MatchScoreResult> {
  const input = toPromptInput(job, candidate);

  try {
    const { data: raw } = await generateJson<unknown>(buildMatchScorePrompt(input));
    const normalized = normalizeMatchScoreResult(raw);
    if (!normalized) {
      throw new Error("Invalid match score payload");
    }
    return {
      matchScore: normalized.matchScore,
      matchScoreReason: normalized.reason,
      rating: ratingFromMatchScore(normalized.matchScore),
      source: "ai",
    };
  } catch (error) {
    if (!(error instanceof AiBusyError)) {
      console.warn("[match-score] AI scoring failed, using heuristic", error);
    } else {
      console.warn("[match-score] AI busy, using heuristic");
    }
    return heuristicMatchScore(input);
  }
}

export async function scoreAndPersistCandidate(candidateId: string): Promise<MatchScoreResult | null> {
  await connectToDatabase();

  const candidate = await CandidateModel.findById(candidateId);
  if (!candidate) return null;

  const job = await JobModel.findOne({
    _id: candidate.jobId,
    tenantId: candidate.tenantId,
  });
  if (!job) return null;

  const result = await computeCandidateMatchScore(job, candidate);

  candidate.matchScore = result.matchScore;
  candidate.matchScoreReason = result.matchScoreReason;
  candidate.scoredAt = new Date();
  candidate.rating = result.rating;
  await candidate.save();

  return result;
}
