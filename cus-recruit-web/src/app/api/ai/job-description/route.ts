import { NextResponse } from "next/server";

import {
  AiBusyError,
  buildJobDescriptionPrompt,
  generateJson,
  normalizeJobDescriptionResult,
} from "@/lib/ai";
import { handleAuthError, requireUserPermission } from "@/lib/authz";

type JobDescriptionBody = {
  title?: string;
  team?: string;
  location?: string;
  workType?: string;
  employmentType?: string;
  salaryRange?: string;
  notes?: string;
  tone?: "professional" | "friendly" | "concise";
};

export async function POST(req: Request) {
  try {
    await requireUserPermission("jobs.manage");

    const body = (await req.json()) as JobDescriptionBody;
    const title = body.title?.trim() ?? "";

    if (!title) {
      return NextResponse.json(
        { error: "Job title is required to generate a description." },
        { status: 400 },
      );
    }

    const prompt = buildJobDescriptionPrompt({
      title,
      team: body.team?.trim() || undefined,
      location: body.location?.trim() || undefined,
      workType: body.workType?.trim() || undefined,
      employmentType: body.employmentType?.trim() || undefined,
      salaryRange: body.salaryRange?.trim() || undefined,
      notes: body.notes?.trim() || undefined,
      tone: body.tone,
    });

    const { data: raw } = await generateJson<unknown>(prompt);
    const data = normalizeJobDescriptionResult(raw);
    const description = data.description.trim();

    if (!description) {
      console.warn("[ai/job-description] empty after normalize", {
        keys:
          raw && typeof raw === "object"
            ? Object.keys(raw as Record<string, unknown>)
            : typeof raw,
      });
      return NextResponse.json(
        { error: "AI returned an empty description. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      description,
      ...(data.requirementTags?.length
        ? { requirementTags: data.requirementTags }
        : {}),
    });
  } catch (error) {
    if (error instanceof AiBusyError) {
      return NextResponse.json(
        { error: "AI is busy. Please try again shortly." },
        { status: 429 },
      );
    }

    const { message, status } = handleAuthError(error);
    if (status === 401 || status === 403 || status === 404) {
      return NextResponse.json({ error: message }, { status });
    }

    console.error("[ai/job-description]", error);
    return NextResponse.json(
      { error: "Failed to generate job description." },
      { status: 500 },
    );
  }
}
