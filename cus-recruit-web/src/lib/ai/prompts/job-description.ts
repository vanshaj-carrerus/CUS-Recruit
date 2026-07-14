export type JobDescriptionPromptInput = {
  title: string;
  team?: string;
  location?: string;
  workType?: string;
  employmentType?: string;
  salaryRange?: string;
  /** Optional freeform notes or existing draft to refine */
  notes?: string;
  tone?: "professional" | "friendly" | "concise";
};

export type JobDescriptionAiResult = {
  description: string;
  requirementTags?: string[];
};

export function buildJobDescriptionPrompt(input: JobDescriptionPromptInput): string {
  const tone = input.tone ?? "professional";
  const lines = [
    `Title: ${input.title}`,
    input.team ? `Department: ${input.team}` : null,
    input.location ? `Location: ${input.location}` : null,
    input.workType ? `Work type: ${input.workType}` : null,
    input.employmentType ? `Employment type: ${input.employmentType}` : null,
    input.salaryRange ? `Salary range: ${input.salaryRange}` : null,
    input.notes ? `Notes / existing draft:\n${input.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return `You are an expert technical recruiter writing clear, compelling job descriptions for a modern ATS.

Write a ${tone} job description for the role below. Use plain text only (no HTML). Inside the description string, use short labeled sections such as:
About the role
Responsibilities
Requirements
Nice to have (optional)
What we offer (optional, keep brief)

Rules:
- Be specific and realistic; avoid fluff and buzzword stacks.
- Use bullet lines starting with "-" where lists help.
- Do not invent fake company benefits that were not provided.
- If notes/draft are provided, improve and complete them rather than ignoring them.
- Also suggest 3–8 short skill / requirement tags suitable for filtering.
- CRITICAL: "description" MUST be a single plain-text string (not an object, not an array). Put all sections inside that string, separated by blank lines.

Return ONLY a valid JSON object with this exact shape (keys must match exactly):
{
  "description": "About the role\\n...\\n\\nResponsibilities\\n- ...\\n\\nRequirements\\n- ...",
  "requirementTags": ["Skill1", "Skill2"]
}

# Role context
${lines}
`;
}
