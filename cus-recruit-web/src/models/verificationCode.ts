import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const VERIFICATION_PURPOSES = [
  "verification",
  "login",
] as const;
export type VerificationPurpose = (typeof VERIFICATION_PURPOSES)[number];

const verificationCodeSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    code: {
      type: String,
      required: true,
    },
    purpose: {
      type: String,
      enum: VERIFICATION_PURPOSES,
      default: "verification",
    },
    expires: {
      type: Number,
      required: true,
    },
  },
  {
    versionKey: false,
  },
);

verificationCodeSchema.index({ email: 1, purpose: 1 }, { unique: true });

export type VerificationCodeDocument = InferSchemaType<
  typeof verificationCodeSchema
> & {
  _id: string;
};

export const VerificationCodeModel: Model<
  InferSchemaType<typeof verificationCodeSchema>
> =
  models.VerificationCode ||
  model("VerificationCode", verificationCodeSchema);
