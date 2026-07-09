export type FieldMode = "off" | "optional" | "mandatory";

export interface ApplicationField {
  key: string;
  label: string;
  mode: FieldMode;
}

export interface EvaluationSkill {
  name: string;
  weight: "low" | "medium" | "high";
}

export interface JobSettings {
  application: {
    fields: ApplicationField[];
    allowProfileEdit: boolean;
    autoReplyEnabled: boolean;
    rejectMessageEnabled: boolean;
  };
  candidateInteraction: {
    enabled: boolean;
    customize: boolean;
    greetingMessage: string;
    contactPerson: string;
  };
  evaluation: {
    skills: EvaluationSkill[];
  };
  hiringTeam: {
    colleagues: string[];
  };
}

export const DEFAULT_APPLICATION_FIELDS: ApplicationField[] = [
  { key: "name", label: "Name", mode: "mandatory" },
  { key: "email", label: "Email", mode: "mandatory" },
  { key: "phone", label: "Phone", mode: "optional" },
  { key: "resume", label: "Resume", mode: "mandatory" },
  { key: "coverLetter", label: "Cover letter", mode: "optional" },
  { key: "linkedin", label: "LinkedIn", mode: "optional" },
];

export const DEFAULT_JOB_SETTINGS: JobSettings = {
  application: {
    fields: DEFAULT_APPLICATION_FIELDS,
    allowProfileEdit: false,
    autoReplyEnabled: true,
    rejectMessageEnabled: true,
  },
  candidateInteraction: {
    enabled: true,
    customize: false,
    greetingMessage: "Hi! If you have any questions, feel free to contact us!",
    contactPerson: "",
  },
  evaluation: {
    skills: [],
  },
  hiringTeam: {
    colleagues: [],
  },
};

export function mergeJobSettings(
  partial?: Partial<JobSettings> | null,
): JobSettings {
  if (!partial) return DEFAULT_JOB_SETTINGS;

  return {
    application: {
      ...DEFAULT_JOB_SETTINGS.application,
      ...partial.application,
      fields:
        partial.application?.fields?.length
          ? partial.application.fields
          : DEFAULT_JOB_SETTINGS.application.fields,
    },
    candidateInteraction: {
      ...DEFAULT_JOB_SETTINGS.candidateInteraction,
      ...partial.candidateInteraction,
    },
    evaluation: {
      ...DEFAULT_JOB_SETTINGS.evaluation,
      ...partial.evaluation,
      skills: partial.evaluation?.skills ?? [],
    },
    hiringTeam: {
      ...DEFAULT_JOB_SETTINGS.hiringTeam,
      ...partial.hiringTeam,
      colleagues: partial.hiringTeam?.colleagues ?? [],
    },
  };
}

export const JOB_EDIT_STEPS = [
  { key: "posting", label: "Job posting", icon: "briefcase" },
  { key: "application", label: "Application", icon: "clipboard" },
  { key: "interaction", label: "Candidate interaction", icon: "chat" },
  { key: "stages", label: "Pipeline stages", icon: "layers" },
  { key: "evaluation", label: "Evaluation", icon: "star" },
  { key: "team", label: "Hiring team", icon: "users" },
] as const;

export type JobEditStep = (typeof JOB_EDIT_STEPS)[number]["key"];
