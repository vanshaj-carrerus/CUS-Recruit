export type MatchScorePromptInput = {
  job: {
    title: string;
    description: string;
    team?: string;
    location?: string;
    workType?: string;
    employmentType?: string;
    salaryRange?: string;
    requirementTags?: string[];
  };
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
  };
};

export type MatchScoreAiResult = {
  matchScore: number;
  reason: string;
};

export function buildMatchScorePrompt(input: MatchScorePromptInput): string {
  const jobLines = [
    `Title: ${input.job.title}`,
    input.job.team ? `Team: ${input.job.team}` : null,
    input.job.location ? `Location: ${input.job.location}` : null,
    input.job.workType ? `Work type: ${input.job.workType}` : null,
    input.job.employmentType ? `Employment type: ${input.job.employmentType}` : null,
    input.job.salaryRange ? `Salary range: ${input.job.salaryRange}` : null,
    input.job.requirementTags?.length
      ? `Requirement tags: ${input.job.requirementTags.join(", ")}`
      : null,
    input.job.description
      ? `Description:\n${input.job.description.slice(0, 4000)}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  const screening =
    input.candidate.screeningAnswers &&
    Object.keys(input.candidate.screeningAnswers).length > 0
      ? JSON.stringify(input.candidate.screeningAnswers).slice(0, 2000)
      : "";

  const candidateLines = [
    `Name: ${input.candidate.name}`,
    input.candidate.email ? `Email: ${input.candidate.email}` : null,
    input.candidate.yearsExperience != null
      ? `Years of experience: ${input.candidate.yearsExperience}`
      : null,
    input.candidate.education ? `Education: ${input.candidate.education}` : null,
    input.candidate.expectedSalary != null
      ? `Expected salary: ${input.candidate.expectedSalary} ${input.candidate.salaryCurrency ?? ""} ${
          input.candidate.salaryPeriod === "monthly" ? "per month" : "per year"
        }`.trim()
      : null,
    input.candidate.preferredLocations?.length
      ? `Preferred locations: ${input.candidate.preferredLocations.join(", ")}`
      : null,
    input.candidate.linkedinUrl ? `LinkedIn: ${input.candidate.linkedinUrl}` : null,
    input.candidate.tags?.length ? `Tags: ${input.candidate.tags.join(", ")}` : null,
    input.candidate.resumeUrl ? `Resume uploaded: yes` : `Resume uploaded: no`,
    input.candidate.coverLetter
      ? `Cover letter:\n${input.candidate.coverLetter.slice(0, 2000)}`
      : null,
    screening ? `Screening answers:\n${screening}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return `You are an expert technical recruiter scoring how well a candidate fits a job opening.

Score the candidate from 0 to 100 for overall pipeline fit against the role.
Be realistic: missing resume or thin profiles should rarely score above 70.
Strong alignment on skills, experience, location, and requirements should score higher.

Return ONLY a valid JSON object with this exact shape:
{
  "matchScore": 0,
  "reason": "One or two short sentences explaining the score."
}

Rules:
- matchScore MUST be an integer from 0 to 100.
- reason MUST be plain text, max 220 characters.
- Do not invent credentials the candidate did not provide.

# Job
${jobLines}

# Candidate
${candidateLines}
`;
}

export function normalizeMatchScoreResult(raw: unknown): MatchScoreAiResult | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  const scoreRaw = data.matchScore ?? data.score ?? data.match_score;
  const score = typeof scoreRaw === "number" ? scoreRaw : Number(scoreRaw);
  if (!Number.isFinite(score)) return null;

  const reasonRaw = data.reason ?? data.rationale ?? data.summary;
  const reason =
    typeof reasonRaw === "string" && reasonRaw.trim()
      ? reasonRaw.trim().slice(0, 280)
      : "Scored from available application details.";

  return {
    matchScore: Math.max(0, Math.min(100, Math.round(score))),
    reason,
  };
}
