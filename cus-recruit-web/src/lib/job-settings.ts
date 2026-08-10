export type FieldMode = "off" | "optional" | "mandatory";

export interface ApplicationField {
  key: string;
  label: string;
  mode: FieldMode;
}

export type ScreeningQuestionType =
  | "yes_no"
  | "single_choice"
  | "multi_choice"
  | "range"
  | "video"
  | "text";

export interface ScreeningQuestion {
  id: string;
  type: ScreeningQuestionType;
  label: string;
  required: boolean;
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

export interface EvaluationSkill {
  name: string;
  weight: "low" | "medium" | "high";
}

export interface JobSettings {
  application: {
    fields: ApplicationField[];
    screeningQuestions: ScreeningQuestion[];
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
  { key: "resume", label: "Resume / CV", mode: "mandatory" },
  { key: "additionalFiles", label: "Additional files", mode: "optional" },
  { key: "coverLetter", label: "Cover letter", mode: "optional" },
];

export const EDUCATION_OPTIONS = [
  "High School / Secondary",
  "Diploma / Certificate",
  "Associate Degree",
  "Bachelor's Degree",
  "Bachelor of Arts (BA)",
  "Bachelor of Science (BSc)",
  "Bachelor of Commerce (BCom)",
  "Bachelor of Engineering (BE/BTech)",
  "Master's Degree",
  "Master of Arts (MA)",
  "Master of Science (MSc)",
  "Master of Business Administration (MBA)",
  "Doctorate / PhD",
  "Professional Certification",
  "Other",
] as const;

export const SALARY_CURRENCIES = [
  "INR",
  "USD",
  "SGD",
  "EUR",
  "GBP",
  "AED",
  "AUD",
  "CAD",
  "MYR",
  "HKD",
  "JPY",
  "CHF",
] as const;

export type SalaryCurrency = (typeof SALARY_CURRENCIES)[number];

export const SALARY_PERIODS = ["monthly", "yearly"] as const;
export type SalaryPeriod = (typeof SALARY_PERIODS)[number];

export function normalizeSalaryPeriod(value: unknown): SalaryPeriod {
  const raw = String(value ?? "")
    .trim()
    .toLowerCase();
  if (
    raw === "monthly" ||
    raw === "month" ||
    raw === "per_month" ||
    raw === "per month"
  ) {
    return "monthly";
  }
  if (
    raw === "yearly" ||
    raw === "annual" ||
    raw === "annually" ||
    raw === "year" ||
    raw === "per_year" ||
    raw === "per year"
  ) {
    return "yearly";
  }
  return "yearly";
}

export function salaryPeriodLabel(period: SalaryPeriod | string | null | undefined) {
  return normalizeSalaryPeriod(period) === "monthly" ? "per month" : "per year";
}

export function formatExpectedSalary(input: {
  amount?: number | null;
  currency?: string | null;
  period?: string | null;
}): string {
  if (input.amount == null) return "—";
  const currency = (input.currency || "").trim();
  const amount = input.amount.toLocaleString();
  const period = salaryPeriodLabel(input.period);
  return `${currency ? `${currency} ` : ""}${amount} ${period}`.trim();
}

export function salaryMaxForCurrency(currency: string): number {
  switch (currency) {
    case "INR":
    case "JPY":
      return 10_000_000;
    case "IDR":
      return 500_000_000;
    default:
      return 500_000;
  }
}

export function salaryStepForCurrency(currency: string): number {
  switch (currency) {
    case "INR":
    case "JPY":
      return 10_000;
    default:
      return 1_000;
  }
}

function parseLocationOptions(location: string): string[] {
  return location
    .split(/[,;/|]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function inferWorkAuthRegion(location: string): string {
  const lower = location.toLowerCase();
  if (/\bindia\b|mumbai|bengaluru|bangalore|delhi|hyderabad|pune|chennai/.test(lower)) {
    return "India";
  }
  if (/\bsingapore\b|\bsgd\b/.test(lower)) return "Singapore";
  if (/\bmalaysia\b|kuala lumpur/.test(lower)) return "Malaysia";
  if (/\bunited states\b|\busa\b|\bu\.s\./.test(lower)) return "the United States";
  if (/\bunited kingdom\b|\buk\b/.test(lower)) return "the United Kingdom";
  if (location.trim()) {
    const first = parseLocationOptions(location)[0];
    return first || "this country";
  }
  return "this country";
}

function inferSalaryUnit(salaryRange: string, location: string): string {
  const haystack = `${salaryRange} ${location}`.toUpperCase();
  if (/\bSGD\b|SINGAPORE/.test(haystack)) return "SGD";
  if (/\bUSD\b|\$/.test(haystack)) return "USD";
  if (/\bEUR\b|€/.test(haystack)) return "EUR";
  if (/\bGBP\b|£/.test(haystack)) return "GBP";
  if (/\bINR\b|₹|INDIA/.test(haystack)) return "INR";
  if (/\bMYR\b|MALAYSIA|KUALA/.test(haystack)) return "MYR";
  return "USD";
}

/** Default screening questions for a job — used when none are configured. */
export function buildDefaultScreeningQuestions(job?: {
  location?: string;
  salaryRange?: string;
}): ScreeningQuestion[] {
  const location = job?.location ?? "";
  const locations = parseLocationOptions(location);
  const salaryUnit = inferSalaryUnit(job?.salaryRange ?? "", location);
  const workRegion = inferWorkAuthRegion(location);

  const questions: ScreeningQuestion[] = [
    {
      id: "work_authorization",
      type: "yes_no",
      label: `Are you legally authorized to work in ${workRegion}?`,
      required: true,
    },
    {
      id: "education",
      type: "single_choice",
      label: "What is your highest level of education?",
      required: false,
      options: [...EDUCATION_OPTIONS],
    },
    {
      id: "years_experience",
      type: "range",
      label: "How many years of relevant experience do you have?",
      required: true,
      min: 0,
      max: 30,
      step: 1,
      unit: "years",
    },
    {
      id: "expected_salary",
      type: "range",
      label: "What is your expected Salary?",
      required: true,
      min: 0,
      max: salaryMaxForCurrency(salaryUnit),
      step: salaryStepForCurrency(salaryUnit),
      unit: salaryUnit,
    },
  ];

  if (locations.length > 0) {
    questions.push({
      id: "preferred_locations",
      type: "multi_choice",
      label: "Locations",
      required: true,
      options: locations,
    });
  }

  return questions;
}

export const DEFAULT_JOB_SETTINGS: JobSettings = {
  application: {
    fields: DEFAULT_APPLICATION_FIELDS,
    screeningQuestions: [],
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

  const savedFields = partial.application?.fields ?? [];
  const fields =
    savedFields.length > 0
      ? [
          ...savedFields,
          ...DEFAULT_APPLICATION_FIELDS.filter(
            (defaultField) =>
              !savedFields.some((field) => field.key === defaultField.key),
          ),
        ]
      : DEFAULT_JOB_SETTINGS.application.fields;

  return {
    application: {
      ...DEFAULT_JOB_SETTINGS.application,
      ...partial.application,
      fields,
      screeningQuestions: partial.application?.screeningQuestions ?? [],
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

/** Resolve effective screening questions for a published job. */
export function resolveScreeningQuestions(
  settings: JobSettings,
  job: { location?: string; salaryRange?: string },
): ScreeningQuestion[] {
  if (settings.application.screeningQuestions.length > 0) {
    return settings.application.screeningQuestions;
  }
  return buildDefaultScreeningQuestions(job);
}

export function getFieldMode(
  settings: JobSettings,
  key: string,
): FieldMode {
  const field = settings.application.fields.find((item) => item.key === key);
  return field?.mode ?? "optional";
}

/** Skills shown on the public application form for a job. */
export function resolveJobSkillNames(
  settings?: Partial<JobSettings> | null,
  requirementTags: string[] = [],
): string[] {
  const evaluationSkills = mergeJobSettings(settings).evaluation.skills;
  const fromEvaluation = evaluationSkills
    .map((skill) => skill.name.trim())
    .filter(Boolean);

  if (fromEvaluation.length > 0) {
    return [...new Set(fromEvaluation)];
  }

  return [
    ...new Set(
      requirementTags.map((tag) => tag.trim()).filter(Boolean),
    ),
  ];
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
