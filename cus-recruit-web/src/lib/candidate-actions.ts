import type { CandidateStatus } from "@/models/candidate";
import type { Permission } from "@/lib/permissions";

export type CandidateActionId =
  | "move_stage"
  | "reject"
  | "reopen"
  | "send_email"
  | "send_acknowledgment"
  | "request_info"
  | "send_interview_invite"
  | "schedule_meeting"
  | "send_offer"
  | "mark_hired"
  | "send_welcome"
  | "update_notes";

export interface CandidateActionDef {
  id: CandidateActionId;
  label: string;
  description: string;
  /** Primary CTA styling when this is the recommended next step */
  primary?: boolean;
  /** Permission required beyond applications.manage */
  permission?: Permission;
  /** Action is UI-ready but meetings backend comes later */
  comingSoon?: boolean;
}

const MOVE: CandidateActionDef = {
  id: "move_stage",
  label: "Move stage",
  description: "Advance or move this candidate in the pipeline",
};

const REJECT: CandidateActionDef = {
  id: "reject",
  label: "Reject",
  description: "Decline the application and optionally email the candidate",
};

const EMAIL: CandidateActionDef = {
  id: "send_email",
  label: "Send email",
  description: "Send a custom message to the candidate",
};

const NOTES: CandidateActionDef = {
  id: "update_notes",
  label: "Add notes",
  description: "Capture internal hiring notes and feedback",
};

const SCHEDULE: CandidateActionDef = {
  id: "schedule_meeting",
  label: "Schedule meeting",
  description: "Create a Zoom interview lobby link for this candidate",
};

/** Actions available for each pipeline status. */
export const ACTIONS_BY_STATUS: Record<CandidateStatus, CandidateActionDef[]> = {
  applied: [
    {
      id: "move_stage",
      label: "Move to screening",
      description: "Start screening this candidate",
      primary: true,
    },
    {
      id: "send_acknowledgment",
      label: "Send acknowledgment",
      description: "Confirm you received their application",
    },
    EMAIL,
    NOTES,
    REJECT,
  ],
  screening: [
    {
      id: "move_stage",
      label: "Move to interview",
      description: "Advance for interviews",
      primary: true,
    },
    {
      id: "request_info",
      label: "Request more info",
      description: "Ask the candidate for additional details",
    },
    SCHEDULE,
    EMAIL,
    NOTES,
    REJECT,
  ],
  interview: [
    {
      ...SCHEDULE,
      label: "Schedule interview",
      primary: true,
    },
    {
      id: "send_interview_invite",
      label: "Send interview invite",
      description: "Email interview details to the candidate",
    },
    {
      id: "move_stage",
      label: "Move to offered",
      description: "Ready to extend an offer",
    },
    EMAIL,
    NOTES,
    REJECT,
  ],
  offered: [
    {
      id: "send_offer",
      label: "Send offer letter",
      description: "Generate a PDF offer and email it to the candidate",
      primary: true,
      permission: "offer_letters.manage",
    },
    {
      id: "mark_hired",
      label: "Mark as hired",
      description: "Candidate accepted — move to hired",
    },
    SCHEDULE,
    EMAIL,
    NOTES,
    REJECT,
  ],
  hired: [
    {
      id: "send_welcome",
      label: "Send welcome email",
      description: "Congratulate the new hire",
      primary: true,
      permission: "onboarding.manage",
    },
    {
      id: "update_notes",
      label: "Onboarding notes",
      description: "Track start date, docs, and next steps",
      permission: "onboarding.manage",
    },
    EMAIL,
    MOVE,
  ],
  on_hold: [
    {
      id: "move_stage",
      label: "Resume in pipeline",
      description: "Move back into active review when you are ready",
      primary: true,
    },
    EMAIL,
    NOTES,
    REJECT,
  ],
  rejected: [
    {
      id: "reopen",
      label: "Reopen application",
      description: "Move back into the hiring pipeline",
      primary: true,
    },
    EMAIL,
    NOTES,
  ],
};

/** Suggested next stage when using the primary move action. */
export const DEFAULT_NEXT_STAGE: Partial<
  Record<CandidateStatus, CandidateStatus>
> = {
  applied: "screening",
  screening: "interview",
  interview: "offered",
  offered: "hired",
  on_hold: "screening",
  rejected: "applied",
};

export type EmailTemplateId = string;

export interface EmailTemplatePreset {
  id: EmailTemplateId;
  label: string;
  category: string;
  subject: string;
  body: string;
}

/** Ordered catalog of candidate email templates for the Send email modal. */
export const EMAIL_TEMPLATES: EmailTemplatePreset[] = [
  {
    id: "acknowledgment",
    label: "Application received",
    category: "Screening",
    subject: "We received your application for {{jobTitle}}",
    body: `Hi {{candidateName}},

Thank you for applying to {{jobTitle}} at {{companyName}}. We've received your application and our team will review it shortly.

We appreciate your interest and will be in touch with next steps.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "request_info",
    label: "Request more information",
    category: "Screening",
    subject: "Quick follow-up on your {{jobTitle}} application",
    body: `Hi {{candidateName}},

Thank you for your interest in {{jobTitle}} at {{companyName}}. Could you please share a bit more information so we can continue reviewing your application?

Reply to this email with any updates or documents that may help.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "phone_screen",
    label: "Phone screen invitation",
    category: "Interview",
    subject: "Phone screen for {{jobTitle}} at {{companyName}}",
    body: `Hi {{candidateName}},

We'd like to schedule a brief phone screen for the {{jobTitle}} role at {{companyName}}.

Please reply with a few times that work for you over the next few days, and we'll confirm the call details.

Looking forward to speaking with you.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "interview_invite",
    label: "Interview invitation",
    category: "Interview",
    subject: "Interview invitation — {{jobTitle}} at {{companyName}}",
    body: `Hi {{candidateName}},

We'd like to invite you to interview for {{jobTitle}} at {{companyName}}.

Please reply with your availability over the next few days, and we'll send a calendar invite with meeting details.

Looking forward to speaking with you.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "meeting_scheduled",
    label: "Meeting scheduled",
    category: "Interview",
    subject: "Meeting confirmed — {{jobTitle}} at {{companyName}}",
    body: `Hi {{candidateName}},

Your interview for {{jobTitle}} at {{companyName}} has been scheduled.

We'll send a calendar invite with the date, time, and meeting link shortly. Please let us know if you need to reschedule.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "interview_reminder",
    label: "Interview reminder",
    category: "Interview",
    subject: "Reminder: upcoming interview for {{jobTitle}}",
    body: `Hi {{candidateName}},

This is a friendly reminder about your upcoming interview for {{jobTitle}} at {{companyName}}.

Please join a few minutes early and reach out if you have any questions beforehand.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "technical_assessment",
    label: "Technical assessment",
    category: "Interview",
    subject: "Next step: assessment for {{jobTitle}}",
    body: `Hi {{candidateName}},

As the next step in our process for {{jobTitle}} at {{companyName}}, we'd like you to complete a short technical assessment.

We'll share the link and instructions separately. Please complete it by the deadline mentioned, and reply if you need an extension.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "reference_check",
    label: "Reference check request",
    category: "Offer",
    subject: "Reference check for your {{jobTitle}} application",
    body: `Hi {{candidateName}},

We're progressing your application for {{jobTitle}} at {{companyName}} and would like to complete a reference check.

Please reply with 2–3 professional references (name, title, company, email, and phone), ideally including a recent manager.

Thank you!

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "offer_letter",
    label: "Offer letter",
    category: "Offer",
    subject: "Offer of employment — {{jobTitle}} at {{companyName}}",
    body: `Hi {{candidateName}},

We're delighted to offer you the {{jobTitle}} position at {{companyName}}!

Please find the offer details below (or attached). We're excited about the possibility of you joining our team.

Review the offer at your convenience and reply with any questions. We look forward to your response.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "offer_followup",
    label: "Offer follow-up",
    category: "Offer",
    subject: "Following up on your offer — {{jobTitle}}",
    body: `Hi {{candidateName}},

I wanted to follow up on the offer we extended for {{jobTitle}} at {{companyName}}.

Please let us know if you have any questions or if there's anything we can clarify. We're happy to discuss further and look forward to hearing from you.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "hired",
    label: "Congratulations — hired",
    category: "Hired",
    subject: "Congratulations — you're joining {{companyName}}!",
    body: `Hi {{candidateName}},

Congratulations! We're thrilled to confirm that you'll be joining {{companyName}} as {{jobTitle}}.

We'll follow up with onboarding details, paperwork, and your start date shortly. Welcome to the team!

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "welcome",
    label: "Welcome / onboarding",
    category: "Hired",
    subject: "Welcome to {{companyName}}!",
    body: `Hi {{candidateName}},

Welcome to {{companyName}}! We're excited to have you join us as {{jobTitle}}.

Over the coming days you'll receive onboarding information, including start date logistics, what to bring, and who to meet on day one.

If you have any questions before then, just reply to this email.

Welcome aboard!

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "start_date",
    label: "Start date confirmation",
    category: "Hired",
    subject: "Your start date at {{companyName}}",
    body: `Hi {{candidateName}},

We're confirming your start date for the {{jobTitle}} role at {{companyName}}.

Please reply to confirm you received this, and let us know if you have any questions about arrival time, dress code, or first-day logistics.

Looking forward to seeing you soon!

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "documents_request",
    label: "Request documents",
    category: "Hired",
    subject: "Documents needed for your {{jobTitle}} onboarding",
    body: `Hi {{candidateName}},

To complete your onboarding for {{jobTitle}} at {{companyName}}, please send the following documents at your earliest convenience:

• Government-issued ID
• Signed offer / employment agreement (if not already returned)
• Tax / payroll forms as applicable

Reply to this email with the attachments, or let us know if you need more time.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "on_hold",
    label: "Application on hold",
    category: "Status",
    subject: "Update on your {{jobTitle}} application",
    body: `Hi {{candidateName}},

Thank you again for your interest in {{jobTitle}} at {{companyName}}.

We're temporarily pausing this role while we finalize a few internal details. Your application remains under consideration, and we'll reach out as soon as we have an update.

We appreciate your patience.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "rejection",
    label: "Rejection",
    category: "Status",
    subject: "Update on your {{jobTitle}} application",
    body: `Hi {{candidateName}},

Thank you for your interest in {{jobTitle}} at {{companyName}} and for the time you invested in our process.

After careful consideration, we've decided to move forward with other candidates whose experience more closely matches our current needs.

We truly appreciate your interest and wish you every success in your search.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "rejection_after_interview",
    label: "Rejection after interview",
    category: "Status",
    subject: "Thank you for interviewing — {{jobTitle}}",
    body: `Hi {{candidateName}},

Thank you for taking the time to interview for {{jobTitle}} at {{companyName}}. We enjoyed learning more about your experience and background.

After careful consideration, we've decided to move forward with another candidate for this role. This was a difficult decision and not a reflection of your abilities.

We appreciate your interest in {{companyName}} and wish you the very best.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "thank_you",
    label: "Thank you / general",
    category: "General",
    subject: "Thank you — {{jobTitle}} at {{companyName}}",
    body: `Hi {{candidateName}},

Thank you for your interest in {{jobTitle}} at {{companyName}} and for the time you've spent with our team.

We'll be in touch with next steps soon. In the meantime, feel free to reply if you have any questions.

Best regards,
{{senderName}}
{{companyName}} Talent Team`,
  },
  {
    id: "custom",
    label: "Custom message",
    category: "General",
    subject: "Regarding your {{jobTitle}} application",
    body: `Hi {{candidateName}},

`,
  },
];

/** @deprecated Prefer EMAIL_TEMPLATES — kept for any callers using key lookup. */
export const EMAIL_PRESETS: Record<
  string,
  { subject: string; body: string; label: string }
> = Object.fromEntries(
  EMAIL_TEMPLATES.map((t) => [
    t.id,
    { label: t.label, subject: t.subject, body: t.body },
  ]),
);

export function fillEmailTemplate(
  template: string,
  vars: {
    candidateName: string;
    jobTitle: string;
    companyName: string;
    senderName?: string;
  },
) {
  return template
    .replaceAll("{{candidateName}}", vars.candidateName)
    .replaceAll("{{jobTitle}}", vars.jobTitle)
    .replaceAll("{{companyName}}", vars.companyName)
    .replaceAll("{{senderName}}", vars.senderName?.trim() || "Hiring Team");
}

export function getActionsForStatus(
  status: CandidateStatus,
  permissions: Permission[],
): CandidateActionDef[] {
  const actions = ACTIONS_BY_STATUS[status] ?? [];
  return actions.filter((action) => {
    if (!action.permission) return true;
    return permissions.includes(action.permission);
  });
}
