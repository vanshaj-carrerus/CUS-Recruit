export {

  buildJobDescriptionPrompt,

  type JobDescriptionAiResult,

  type JobDescriptionPromptInput,

} from "./job-description";

export { normalizeJobDescriptionResult } from "./normalize-job-description";

export {

  buildEmailTemplatePrompt,

  type EmailTemplateAiResult,

  type EmailTemplatePromptInput,

} from "./email-template";

export { normalizeEmailTemplateResult } from "./normalize-email-template";

export {

  buildMatchScorePrompt,

  normalizeMatchScoreResult,

  type MatchScoreAiResult,

  type MatchScorePromptInput,

} from "./match-score";

export {

  buildExtractResumeSkillsPrompt,

  normalizeExtractResumeSkillsResult,

  type ExtractResumeSkillsAiResult,

} from "./extract-resume-skills";



/**

 * Central registry for AI prompts. Add new builders here as features land

 * (e.g. rank-candidates, sort-applications).

 */

export const aiPrompts = {

  jobDescription: "job-description",

  emailTemplate: "email-template",

  matchScore: "match-score",

  extractResumeSkills: "extract-resume-skills",

} as const;



export type AiPromptKey = (typeof aiPrompts)[keyof typeof aiPrompts];

