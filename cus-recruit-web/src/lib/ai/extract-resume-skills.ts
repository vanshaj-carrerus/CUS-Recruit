import { connectToDatabase } from "@/lib/mongodb";
import { extractResumeTextFromUrl } from "@/lib/resume-text";
import { CandidateModel } from "@/models/candidate";

import { generateJson } from "./engine";
import {
  buildExtractResumeSkillsPrompt,
  normalizeExtractResumeSkillsResult,
} from "./prompts/extract-resume-skills";
import { AiBusyError } from "./types";

export async function extractSkillsFromResumeText(resumeText: string): Promise<string[]> {
  const text = resumeText.trim();
  if (!text) return [];

  try {
    const { data: raw } = await generateJson<unknown>(
      buildExtractResumeSkillsPrompt(text),
    );
    const normalized = normalizeExtractResumeSkillsResult(raw);
    return normalized?.skills ?? [];
  } catch (error) {
    if (error instanceof AiBusyError) {
      console.warn("[resume-skills] AI busy, skipping skill extraction");
    } else {
      console.warn("[resume-skills] AI extraction failed", error);
    }
    return [];
  }
}

/**
 * Reads the candidate resume, extracts skills via AI, and persists them to
 * both `skills` and `tags` (tags are what match scoring already consumes).
 */
export async function extractAndPersistResumeSkills(
  candidateId: string,
): Promise<string[]> {
  await connectToDatabase();

  const candidate = await CandidateModel.findById(candidateId);
  if (!candidate) return [];

  const resumeUrl = candidate.resumeUrl ?? "";
  if (!resumeUrl) {
    candidate.skills = [];
    candidate.tags = [];
    await candidate.save();
    return [];
  }

  const resumeText = await extractResumeTextFromUrl(resumeUrl);
  const skills = await extractSkillsFromResumeText(resumeText);

  candidate.skills = skills;
  candidate.tags = skills;
  await candidate.save();

  return skills;
}
