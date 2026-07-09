import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const JOB_STATUS = ["draft", "published"] as const;
export type JobStatus = (typeof JOB_STATUS)[number];

export const WORK_TYPES = ["remote", "hybrid", "onsite"] as const;
export type WorkType = (typeof WORK_TYPES)[number];

export const EMPLOYMENT_TYPES = ["full-time", "part-time", "contract"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

const jobSchema = new Schema(
  {
    tenantId: {
      type: String,
      required: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    salaryRange: {
      type: String,
      default: "",
      trim: true,
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    team: {
      type: String,
      default: "",
      trim: true,
    },
    workType: {
      type: String,
      enum: WORK_TYPES,
      default: "hybrid",
    },
    employmentType: {
      type: String,
      enum: EMPLOYMENT_TYPES,
      default: "full-time",
    },
    recruiter: {
      type: String,
      default: "",
      trim: true,
    },
    requirementTags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: JOB_STATUS,
      default: "draft",
      required: true,
    },
    pinned: {
      type: Boolean,
      default: false,
      index: true,
    },
    pinnedAt: {
      type: Date,
      default: null,
    },
    settings: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
    versionKey: false,
  },
);

jobSchema.index({ tenantId: 1, slug: 1 }, { unique: true });

export type JobDocument = InferSchemaType<typeof jobSchema> & {
  _id: string;
};

export const JobModel: Model<InferSchemaType<typeof jobSchema>> =
  models.Job || model("Job", jobSchema);
