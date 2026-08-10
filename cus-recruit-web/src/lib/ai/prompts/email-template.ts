export type EmailTemplatePromptInput = {
  label: string;
  subject: string;
  category?: string;
  /** Optional existing draft to refine */
  notes?: string;
};

export type EmailTemplateAiResult = {
  body: string;
};

export function buildEmailTemplatePrompt(input: EmailTemplatePromptInput): string {
  const lines = [
    `Template label: ${input.label}`,
    `Email subject: ${input.subject}`,
    input.category ? `Category: ${input.category}` : null,
    input.notes ? `Existing draft / notes:\n${input.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return `You are an expert recruiting communications writer for a modern ATS (applicant tracking system).

Write a professional candidate email BODY template based on the label and subject below.

CRITICAL — placeholders (must use exact spelling and double curly braces):
- {{candidateName}} — the candidate's full name
- {{jobTitle}} — the job / role title
- {{companyName}} — the hiring company name
- {{senderName}} — the recruiter or hiring manager sending the email

Rules:
- Return plain text only (no HTML, no markdown fences).
- Open with a greeting that uses {{candidateName}} (e.g. "Hi {{candidateName}},").
- Reference {{jobTitle}} and {{companyName}} naturally where they belong for this kind of email.
- Close with a sign-off that includes {{senderName}} and {{companyName}} (e.g. "Best regards,\\n{{senderName}}\\n{{companyName}} Talent Team").
- Do NOT invent fake dates, salary numbers, meeting links, or specific deadlines unless the label/subject clearly needs a bracketed placeholder like [Insert date].
- Do NOT replace placeholders with sample names like "John" or "Acme" — keep the {{variable}} tokens so the ATS can fill them later.
- Keep tone warm, clear, and professional; length ~120–220 words unless the subject implies a shorter note.
- If an existing draft is provided, improve it while preserving intent and required placeholders.
- CRITICAL: "body" MUST be a single plain-text string (not an object, not an array).

Return ONLY a valid JSON object with this exact shape (keys must match exactly):
{
  "body": "Hi {{candidateName}},\\n\\n...\\n\\nBest regards,\\n{{senderName}}\\n{{companyName}} Talent Team"
}

# Template context
${lines}
`;
}
