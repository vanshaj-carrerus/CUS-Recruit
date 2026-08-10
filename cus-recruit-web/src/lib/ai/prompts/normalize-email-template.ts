import type { EmailTemplateAiResult } from "./email-template";

function asString(value: unknown): string {
  if (typeof value === "string") return value;
  if (value == null) return "";
  return String(value);
}

function pickBody(raw: Record<string, unknown>): string {
  const candidates = [
    raw.body,
    raw.emailBody,
    raw.message,
    raw.content,
    raw.template,
    raw.text,
  ];

  for (const candidate of candidates) {
    const text = asString(candidate).trim();
    if (text) return text;
  }

  return "";
}

/** Ensure common placeholders use the exact ATS token format. */
function normalizePlaceholders(body: string): string {
  return body
    .replace(/\{\{\s*candidate[_ ]?name\s*\}\}/gi, "{{candidateName}}")
    .replace(/\{\{\s*job[_ ]?title\s*\}\}/gi, "{{jobTitle}}")
    .replace(/\{\{\s*company[_ ]?name\s*\}\}/gi, "{{companyName}}")
    .replace(/\{\{\s*sender[_ ]?name\s*\}\}/gi, "{{senderName}}")
    .replace(/\{\{\s*candidate\s*\}\}/gi, "{{candidateName}}")
    .replace(/\{\{\s*role\s*\}\}/gi, "{{jobTitle}}")
    .replace(/\{\{\s*company\s*\}\}/gi, "{{companyName}}")
    .replace(/\{\{\s*recruiter\s*\}\}/gi, "{{senderName}}")
    .replace(/\{\{\s*hiring[_ ]?manager\s*\}\}/gi, "{{senderName}}");
}

export function normalizeEmailTemplateResult(raw: unknown): EmailTemplateAiResult {
  if (typeof raw === "string") {
    return { body: normalizePlaceholders(raw.trim()) };
  }

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { body: "" };
  }

  const body = normalizePlaceholders(pickBody(raw as Record<string, unknown>));
  return { body };
}
