export type ExtractResumeSkillsAiResult = {
  skills: string[];
};

export function buildExtractResumeSkillsPrompt(resumeText: string): string {
  const clipped = resumeText.slice(0, 36_000);

  return `You are an expert technical recruiter extracting skills from a candidate resume.

Read the resume text and extract the candidate's real skills — technical skills, tools, frameworks, languages, platforms, and professional competencies that are explicitly present or clearly evidenced in the resume.

Return ONLY a valid JSON object with this exact shape:
{
  "skills": ["Skill1", "Skill2"]
}

Rules:
- skills MUST be an array of short skill names (1–4 words each).
- Include 5–30 skills when the resume supports it; use [] if none are clear.
- Prefer canonical names (e.g. "React", "TypeScript", "AWS", "Project Management").
- Do not invent skills that are not supported by the resume.
- Do not include soft fluff like "hard worker" or "team player" unless listed as a named competency.
- Deduplicate closely related duplicates (keep one canonical form).

# Resume
${clipped}
`;
}

export function normalizeExtractResumeSkillsResult(
  raw: unknown,
): ExtractResumeSkillsAiResult | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  const list = data.skills ?? data.skill_list ?? data.tags;
  if (!Array.isArray(list)) return null;

  const seen = new Set<string>();
  const skills: string[] = [];

  for (const item of list) {
    const skill = String(item ?? "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60);
    if (!skill) continue;
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    skills.push(skill);
    if (skills.length >= 40) break;
  }

  return { skills };
}
