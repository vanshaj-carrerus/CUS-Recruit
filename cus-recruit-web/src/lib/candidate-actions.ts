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

export const EMAIL_PRESETS: Record<
  string,
  { subject: string; body: string; label: string }
> = {
  acknowledgment: {
    label: "Application received",
    subject: "We received your application for {{jobTitle}}",
    body: `Hi {{candidateName}},

Thank you for applying to {{jobTitle}} at {{companyName}}. We've received your application and our team will review it shortly.

We appreciate your interest and will be in touch with next steps.

Best regards,
{{companyName}} Talent Team`,
  },
  request_info: {
    label: "Request more information",
    subject: "Quick follow-up on your {{jobTitle}} application",
    body: `Hi {{candidateName}},

Thank you for your interest in {{jobTitle}} at {{companyName}}. Could you please share a bit more information so we can continue reviewing your application?

Reply to this email with any updates or documents that may help.

Best regards,
{{companyName}} Talent Team`,
  },
  interview_invite: {
    label: "Interview invitation",
    subject: "Interview invitation — {{jobTitle}} at {{companyName}}",
    body: `Hi {{candidateName}},

We'd like to invite you to interview for {{jobTitle}} at {{companyName}}.

Please reply with your availability over the next few days, and we'll send a calendar invite with meeting details.

Looking forward to speaking with you.

Best regards,
{{companyName}} Talent Team`,
  },
  rejection: {
    label: "Rejection",
    subject: "Update on your {{jobTitle}} application",
    body: `Hi {{candidateName}},

Thank you for your interest in {{jobTitle}} at {{companyName}} and for the time you invested in our process.

After careful consideration, we've decided to move forward with other candidates whose experience more closely matches our current needs.

We truly appreciate your interest and wish you every success in your search.

Best regards,
{{companyName}} Talent Team`,
  },
  welcome: {
    label: "Welcome / hired",
    subject: "Welcome to {{companyName}}!",
    body: `Hi {{candidateName}},

Congratulations — and welcome to {{companyName}}! We're thrilled that you'll be joining us as {{jobTitle}}.

We'll follow up shortly with onboarding details, start date, and everything you need for day one.

Welcome aboard!

Best regards,
{{companyName}} Talent Team`,
  },
  custom: {
    label: "Custom message",
    subject: "Regarding your {{jobTitle}} application",
    body: `Hi {{candidateName}},

`,
  },
};

export function fillEmailTemplate(
  template: string,
  vars: {
    candidateName: string;
    jobTitle: string;
    companyName: string;
  },
) {
  return template
    .replaceAll("{{candidateName}}", vars.candidateName)
    .replaceAll("{{jobTitle}}", vars.jobTitle)
    .replaceAll("{{companyName}}", vars.companyName);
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
