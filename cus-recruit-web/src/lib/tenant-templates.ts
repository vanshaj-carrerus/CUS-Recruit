import {
  EMAIL_TEMPLATES,
  fillEmailTemplate,
  type EmailTemplatePreset,
} from "@/lib/candidate-actions";

export type TemplatePlaceholders = {
  candidateName: string;
  jobTitle: string;
  companyName: string;
  senderName?: string;
};

export type ManagedEmailTemplate = EmailTemplatePreset & {
  enabled: boolean;
  isCustom: boolean;
};

export type ManagedDocumentTemplate = {
  id: string;
  label: string;
  category: string;
  description: string;
  /** Plain-text / markdown-ish body used to generate an attachable file when no fileUrl. */
  content: string;
  fileUrl: string | null;
  fileName: string | null;
  mimeType: string | null;
  enabled: boolean;
  isCustom: boolean;
};

export const DOCUMENT_TEMPLATE_CATEGORIES = [
  "Offer",
  "Legal",
  "Onboarding",
  "General",
] as const;

/** Built-in document templates companies commonly send with candidate emails. */
export const DEFAULT_DOCUMENT_TEMPLATES: ManagedDocumentTemplate[] = [
  {
    id: "offer_letter",
    label: "Offer letter",
    category: "Offer",
    description: "Formal employment offer with role, start date, and compensation placeholders.",
    content: `OFFER OF EMPLOYMENT

{{companyName}}
Date: {{date}}

Dear {{candidateName}},

We are pleased to offer you the position of {{jobTitle}} at {{companyName}}.

Position: {{jobTitle}}
Start date: [Insert start date]
Compensation: [Insert base salary / total package]
Employment type: Full-time
Location: [Insert location / remote policy]
Reporting to: [Insert manager name]

This offer is contingent upon successful completion of any required background checks and verification of employment eligibility.

Please sign and return this letter by [Insert deadline] to confirm your acceptance.

We are excited about the possibility of you joining {{companyName}}.

Sincerely,
{{senderName}}
{{companyName}} Talent Team`,
    fileUrl: null,
    fileName: "Offer_Letter.txt",
    mimeType: "text/plain",
    enabled: true,
    isCustom: false,
  },
  {
    id: "offer_summary",
    label: "Offer summary",
    category: "Offer",
    description: "One-page overview of compensation, benefits, and key terms.",
    content: `OFFER SUMMARY — {{jobTitle}}

Candidate: {{candidateName}}
Company: {{companyName}}
Prepared by: {{senderName}}
Date: {{date}}

Role overview
- Title: {{jobTitle}}
- Team / department: [Insert]
- Work arrangement: [On-site / Hybrid / Remote]

Compensation
- Base salary: [Insert]
- Bonus / variable pay: [Insert]
- Equity (if applicable): [Insert]

Benefits highlights
- Health insurance: [Insert]
- Paid time off: [Insert]
- Retirement / 401(k): [Insert]
- Other perks: [Insert]

Next steps
1. Review this summary and the formal offer letter.
2. Reply with questions or acceptance.
3. Complete onboarding paperwork once accepted.

This summary is for discussion purposes and does not replace the formal offer letter.`,
    fileUrl: null,
    fileName: "Offer_Summary.txt",
    mimeType: "text/plain",
    enabled: true,
    isCustom: false,
  },
  {
    id: "nda",
    label: "Confidentiality / NDA",
    category: "Legal",
    description: "Mutual confidentiality agreement for interviews and offer discussions.",
    content: `CONFIDENTIALITY AGREEMENT (NDA)

This Confidentiality Agreement is entered into as of {{date}} between {{companyName}} ("Company") and {{candidateName}} ("Recipient").

1. Purpose
Recipient may receive confidential information in connection with discussions regarding the {{jobTitle}} opportunity.

2. Confidential information
Includes business plans, product details, customer data, compensation discussions, and any non-public materials shared by Company.

3. Obligations
Recipient agrees not to disclose confidential information to third parties and to use it solely for evaluating the opportunity.

4. Exclusions
Information that is public, independently developed, or rightfully received from another source is not confidential.

5. Term
Obligations continue for 2 years from the date of disclosure, or longer where required by law.

6. Return / destruction
Upon request, Recipient will return or destroy confidential materials.

Acknowledged and agreed:

_______________________________     ______________
{{candidateName}}                    Date

_______________________________     ______________
{{companyName}} authorized signer    Date`,
    fileUrl: null,
    fileName: "NDA_Confidentiality.txt",
    mimeType: "text/plain",
    enabled: true,
    isCustom: false,
  },
  {
    id: "background_check_consent",
    label: "Background check consent",
    category: "Legal",
    description: "Candidate authorization for employment screening.",
    content: `BACKGROUND CHECK AUTHORIZATION

Candidate: {{candidateName}}
Role: {{jobTitle}}
Company: {{companyName}}
Date: {{date}}

I authorize {{companyName}} and its designated screening provider to obtain background information for employment purposes. This may include identity verification, employment history, education verification, and criminal records where permitted by law.

I understand that:
- Information will be used only for hiring decisions related to {{jobTitle}}.
- I may receive a copy of any consumer report used in the decision, where required by law.
- I can withdraw this consent by contacting {{companyName}} in writing before the check begins.

Signature: ___________________________
Printed name: {{candidateName}}
Date: _______________`,
    fileUrl: null,
    fileName: "Background_Check_Consent.txt",
    mimeType: "text/plain",
    enabled: true,
    isCustom: false,
  },
  {
    id: "employment_agreement_outline",
    label: "Employment agreement outline",
    category: "Legal",
    description: "High-level employment terms outline for review before final contract.",
    content: `EMPLOYMENT AGREEMENT OUTLINE

{{companyName}} — {{jobTitle}}
Candidate: {{candidateName}}
Prepared: {{date}}
Prepared by: {{senderName}}

1. Parties
Employer: {{companyName}}
Employee: {{candidateName}}

2. Position & duties
Title: {{jobTitle}}
Primary responsibilities: [Insert]
Work location: [Insert]

3. Compensation & benefits
Base pay: [Insert]
Pay frequency: [Insert]
Benefits eligibility: [Insert]

4. Schedule & employment status
Full-time / part-time / contract: [Insert]
Expected hours: [Insert]

5. Confidentiality & IP
Employee will protect company confidential information and assign work product as required by company policy.

6. Termination
Either party may terminate employment according to applicable law and company policy. Notice period: [Insert].

7. Governing law
[Insert jurisdiction]

This outline is not a binding contract. A formal agreement will be provided for signature.`,
    fileUrl: null,
    fileName: "Employment_Agreement_Outline.txt",
    mimeType: "text/plain",
    enabled: true,
    isCustom: false,
  },
  {
    id: "benefits_overview",
    label: "Benefits overview",
    category: "Onboarding",
    description: "Welcome packet style overview of company benefits.",
    content: `BENEFITS OVERVIEW — {{companyName}}

Welcome, {{candidateName}}!

As you join us as {{jobTitle}}, here is a quick look at benefits available to eligible employees.

Health & wellness
- Medical, dental, and vision coverage: [Insert plan summary]
- Employee assistance program: [Insert]

Time off
- Vacation / PTO: [Insert]
- Sick leave: [Insert]
- Holidays: [Insert]

Financial
- Retirement plan: [Insert]
- Equity / bonus programs: [Insert]

Growth
- Learning stipend: [Insert]
- Career development support: [Insert]

Questions?
Contact {{senderName}} or People Operations at {{companyName}}.

Document date: {{date}}`,
    fileUrl: null,
    fileName: "Benefits_Overview.txt",
    mimeType: "text/plain",
    enabled: true,
    isCustom: false,
  },
  {
    id: "onboarding_checklist",
    label: "Onboarding checklist",
    category: "Onboarding",
    description: "Day-one checklist for new hires.",
    content: `ONBOARDING CHECKLIST — {{companyName}}

New hire: {{candidateName}}
Role: {{jobTitle}}
Prepared by: {{senderName}}
Date: {{date}}

Before day one
[ ] Signed offer returned
[ ] Personal details / tax forms submitted
[ ] Equipment preferences shared
[ ] Start date confirmed

Day one
[ ] Welcome meeting with manager
[ ] Account / email access
[ ] Tools & security setup
[ ] Team introductions

First week
[ ] Role expectations discussion
[ ] 30/60/90 day goals drafted
[ ] Benefits enrollment started
[ ] Buddy / mentor assigned

Notes:
________________________________________________
________________________________________________`,
    fileUrl: null,
    fileName: "Onboarding_Checklist.txt",
    mimeType: "text/plain",
    enabled: true,
    isCustom: false,
  },
  {
    id: "relocation_policy",
    label: "Relocation support summary",
    category: "General",
    description: "Relocation assistance summary for candidates moving for the role.",
    content: `RELOCATION SUPPORT SUMMARY — {{companyName}}

Candidate: {{candidateName}}
Role: {{jobTitle}}
Date: {{date}}

{{companyName}} may provide relocation support for eligible hires. Typical coverage can include:

- Household goods shipment or stipend: [Insert]
- Temporary housing: [Insert]
- Travel for candidate / family: [Insert]
- Miscellaneous relocation allowance: [Insert]

Eligibility and amounts depend on level, distance, and internal policy. This summary is informational and not a guarantee of benefits.

Please discuss details with {{senderName}} before making relocation commitments.`,
    fileUrl: null,
    fileName: "Relocation_Support.txt",
    mimeType: "text/plain",
    enabled: true,
    isCustom: false,
  },
];

export function getDefaultEmailTemplates(): ManagedEmailTemplate[] {
  return EMAIL_TEMPLATES.map((template) => ({
    ...template,
    enabled: true,
    isCustom: false,
  }));
}

export function getDefaultDocumentTemplates(): ManagedDocumentTemplate[] {
  return DEFAULT_DOCUMENT_TEMPLATES.map((template) => ({ ...template }));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function normalizeEmailTemplates(raw: unknown): ManagedEmailTemplate[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return getDefaultEmailTemplates();
  }

  const normalized: ManagedEmailTemplate[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = typeof item.id === "string" ? item.id.trim() : "";
    const label = typeof item.label === "string" ? item.label.trim() : "";
    const subject = typeof item.subject === "string" ? item.subject : "";
    const body = typeof item.body === "string" ? item.body : "";
    if (!id || !label || !subject.trim() || !body.trim()) continue;

    normalized.push({
      id,
      label,
      category:
        typeof item.category === "string" && item.category.trim()
          ? item.category.trim()
          : "General",
      subject,
      body,
      enabled: readEnabledFlag(item.enabled),
      isCustom: Boolean(item.isCustom),
    });
  }

  return normalized.length > 0 ? normalized : getDefaultEmailTemplates();
}

function readEnabledFlag(value: unknown): boolean {
  if (value === false || value === 0 || value === "false") return false;
  return true;
}

/** Plain objects safe for MongoDB $set (explicit booleans, no prototypes). */
export function toPlainEmailTemplates(
  templates: ManagedEmailTemplate[],
): ManagedEmailTemplate[] {
  return templates.map((template) => ({
    id: String(template.id),
    label: String(template.label),
    category: String(template.category || "General"),
    subject: String(template.subject),
    body: String(template.body),
    enabled: template.enabled === true,
    isCustom: template.isCustom === true,
  }));
}

export function toPlainDocumentTemplates(
  templates: ManagedDocumentTemplate[],
): ManagedDocumentTemplate[] {
  return templates.map((template) => ({
    id: String(template.id),
    label: String(template.label),
    category: String(template.category || "General"),
    description: String(template.description || ""),
    content: String(template.content || ""),
    fileUrl: template.fileUrl ? String(template.fileUrl) : null,
    fileName: template.fileName ? String(template.fileName) : null,
    mimeType: template.mimeType ? String(template.mimeType) : null,
    enabled: template.enabled === true,
    isCustom: template.isCustom === true,
  }));
}

export function normalizeDocumentTemplates(raw: unknown): ManagedDocumentTemplate[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return getDefaultDocumentTemplates();
  }

  const normalized: ManagedDocumentTemplate[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = typeof item.id === "string" ? item.id.trim() : "";
    const label = typeof item.label === "string" ? item.label.trim() : "";
    if (!id || !label) continue;

    const content = typeof item.content === "string" ? item.content : "";
    const fileUrl =
      typeof item.fileUrl === "string" && item.fileUrl.trim()
        ? item.fileUrl.trim()
        : null;
    if (!content.trim() && !fileUrl) continue;

    normalized.push({
      id,
      label,
      category:
        typeof item.category === "string" && item.category.trim()
          ? item.category.trim()
          : "General",
      description:
        typeof item.description === "string" ? item.description.trim() : "",
      content,
      fileUrl,
      fileName:
        typeof item.fileName === "string" && item.fileName.trim()
          ? item.fileName.trim()
          : fileUrl
            ? "Attachment"
            : `${label.replace(/\s+/g, "_")}.txt`,
      mimeType:
        typeof item.mimeType === "string" && item.mimeType.trim()
          ? item.mimeType.trim()
          : fileUrl
            ? "application/octet-stream"
            : "text/plain",
      enabled: readEnabledFlag(item.enabled),
      isCustom: Boolean(item.isCustom),
    });
  }

  return normalized.length > 0 ? normalized : getDefaultDocumentTemplates();
}

export function fillDocumentTemplate(
  template: string,
  vars: TemplatePlaceholders & { date?: string },
) {
  const withEmail = fillEmailTemplate(template, vars);
  return withEmail.replaceAll(
    "{{date}}",
    vars.date ??
      new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
  );
}

export function createTemplateId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
