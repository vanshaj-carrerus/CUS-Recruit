export {
  buildJobDescriptionPrompt,
  type JobDescriptionAiResult,
  type JobDescriptionPromptInput,
} from "./job-description";
export { normalizeJobDescriptionResult } from "./normalize-job-description";
export {
  buildMatchScorePrompt,
  normalizeMatchScoreResult,
  type MatchScoreAiResult,
  type MatchScorePromptInput,
} from "./match-score";

/**
 * Central registry for AI prompts. Add new builders here as features land
 * (e.g. rank-candidates, sort-applications).
 */
export const aiPrompts = {
  jobDescription: "job-description",
  matchScore: "match-score",
} as const;

export type AiPromptKey = (typeof aiPrompts)[keyof typeof aiPrompts];
