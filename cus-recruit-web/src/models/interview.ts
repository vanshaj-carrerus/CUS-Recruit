import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";
import { randomBytes } from "crypto";

const interviewSchema = new Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tenantId: {
      type: String,
      required: true,
      index: true,
    },
    createdByUserId: {
      type: String,
      required: true,
    },
    candidateId: {
      type: String,
      default: null,
      index: true,
    },
    jobId: {
      type: String,
      default: null,
      index: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    meetingNumber: {
      type: String,
      required: true,
      index: true,
    },
    password: {
      type: String,
      default: "",
    },
    zoomMeetingId: {
      type: Number,
      required: true,
    },
    zoomJoinUrl: {
      type: String,
      default: "",
    },
    zoomStartUrl: {
      type: String,
      default: "",
    },
    startTime: {
      type: Date,
      default: null,
      index: true,
    },
    durationMinutes: {
      type: Number,
      default: 60,
    },
    timezone: {
      type: String,
      default: "UTC",
    },
    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled"],
      default: "scheduled",
      index: true,
    },
  },
  { timestamps: true },
);

interviewSchema.index({ tenantId: 1, startTime: 1 });

export type InterviewDocument = InferSchemaType<typeof interviewSchema> & {
  _id: { toString(): string };
  createdAt: Date;
  updatedAt: Date;
};

export const InterviewModel =
  (models.Interview as Model<InterviewDocument>) ||
  model<InterviewDocument>("Interview", interviewSchema);

export function createInterviewToken() {
  return randomBytes(24).toString("hex");
}
