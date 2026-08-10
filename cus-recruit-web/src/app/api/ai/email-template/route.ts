import { NextResponse } from "next/server";

import {
  AiBusyError,
  buildEmailTemplatePrompt,
  generateJson,
  normalizeEmailTemplateResult,
} from "@/lib/ai";
import { handleAuthError, requireTenantAdmin } from "@/lib/authz";

type EmailTemplateBody = {
  label?: string;
  subject?: string;
  category?: string;
  notes?: string;
};

export async function POST(req: Request) {
  try {
    await requireTenantAdmin();

    const body = (await req.json()) as EmailTemplateBody;
    const label = body.label?.trim() ?? "";
    const subject = body.subject?.trim() ?? "";

    if (!label) {
      return NextResponse.json(
        { error: "Template label is required to generate with AI." },
        { status: 400 },
      );
    }

    if (!subject) {
      return NextResponse.json(
        { error: "Subject is required to generate with AI." },
        { status: 400 },
      );
    }

    const prompt = buildEmailTemplatePrompt({
      label,
      subject,
      category: body.category?.trim() || undefined,
      notes: body.notes?.trim() || undefined,
    });

    const { data: raw } = await generateJson<unknown>(prompt);
    const data = normalizeEmailTemplateResult(raw);
    const emailBody = data.body.trim();

    if (!emailBody) {
      console.warn("[ai/email-template] empty after normalize", {
        keys:
          raw && typeof raw === "object"
            ? Object.keys(raw as Record<string, unknown>)
            : typeof raw,
      });
      return NextResponse.json(
        { error: "AI returned an empty template. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({ body: emailBody });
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

    console.error("[ai/email-template]", error);
    return NextResponse.json(
      { error: "Failed to generate email template." },
      { status: 500 },
    );
  }
}
