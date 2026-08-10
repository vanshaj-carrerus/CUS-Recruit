export { generateJson, generateText } from "./engine";

export { AiBusyError, type AiJsonResult, type AiTextResult } from "./types";

export {

  extractAndPersistResumeSkills,

  extractSkillsFromResumeText,

} from "./extract-resume-skills";

export {

  computeCandidateMatchScore,

  scoreAndPersistCandidate,

  type MatchScoreResult,

} from "./score-candidate";

export {

  aiPrompts,

  buildEmailTemplatePrompt,

  buildExtractResumeSkillsPrompt,

  buildJobDescriptionPrompt,

  buildMatchScorePrompt,

  normalizeEmailTemplateResult,

  normalizeExtractResumeSkillsResult,

  normalizeJobDescriptionResult,

  normalizeMatchScoreResult,

  type AiPromptKey,

  type EmailTemplateAiResult,

  type EmailTemplatePromptInput,

  type ExtractResumeSkillsAiResult,

  type JobDescriptionAiResult,

  type JobDescriptionPromptInput,

  type MatchScoreAiResult,

  type MatchScorePromptInput,

} from "./prompts";

