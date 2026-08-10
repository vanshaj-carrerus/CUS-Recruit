import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const CANDIDATE_STATUS = [
  "applied",
  "screening",
  "interview",
  "offered",
  "hired",
  "on_hold",
  "rejected",
] as const;

export type CandidateStatus = (typeof CANDIDATE_STATUS)[number];

export const CANDIDATE_SOURCES = ["application", "manual"] as const;
export type CandidateSource = (typeof CANDIDATE_SOURCES)[number];

const candidateSchema = new Schema(
  {
    jobId: {
      type: String,
      required: true,
      index: true,
    },
    tenantId: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    firstName: {
      type: String,
      default: "",
      trim: true,
    },
    lastName: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    phoneCountryCode: {
      type: String,
      default: "",
      trim: true,
    },
    linkedinUrl: {
      type: String,
      default: "",
      trim: true,
    },
    coverLetter: {
      type: String,
      default: "",
      trim: true,
    },
    resumeUrl: {
      type: String,
      default: "",
      trim: true,
    },
    additionalFileUrls: {
      type: [String],
      default: [],
    },
    videoUrl: {
      type: String,
      default: "",
      trim: true,
    },
    yearsExperience: {
      type: Number,
      default: null,
    },
    expectedSalary: {
      type: Number,
      default: null,
    },
    salaryCurrency: {
      type: String,
      default: "",
      trim: true,
    },
    salaryPeriod: {
      type: String,
      enum: ["monthly", "yearly"],
      default: "yearly",
      trim: true,
    },
    education: {
      type: String,
      default: "",
      trim: true,
    },
    workAuthorized: {
      type: Boolean,
      default: null,
    },
    preferredLocations: {
      type: [String],
      default: [],
    },
    screeningAnswers: {
      type: Schema.Types.Mixed,
      default: {},
    },
    department: {
      type: String,
      default: "",
      trim: true,
    },
    role: {
      type: String,
      default: "",
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    matchScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    matchScoreReason: {
      type: String,
      default: "",
      trim: true,
    },
    scoredAt: {
      type: Date,
      default: null,
    },
    comments: {
      type: [
        {
          id: { type: String, required: true },
          author: { type: String, default: "" },
          body: { type: String, default: "" },
          createdAt: { type: String, default: "" },
          _id: false,
        },
      ],
      default: [],
    },
    nurtured: {
      type: Boolean,
      default: false,
    },
    meetingAt: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: CANDIDATE_STATUS,
      default: "applied",
      required: true,
    },
    source: {
      type: String,
      enum: CANDIDATE_SOURCES,
      default: "application",
    },
    addedBy: {
      type: String,
      default: null,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
    versionKey: false,
  },
);

export type CandidateDocument = InferSchemaType<typeof candidateSchema> & {
  _id: string;
};

export const CandidateModel: Model<InferSchemaType<typeof candidateSchema>> =
  models.Candidate || model("Candidate", candidateSchema);
