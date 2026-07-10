import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

import { PERMISSIONS } from "@/lib/permissions";
import { USER_ROLES } from "@/models/user";

const inviteSchema = new Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    tenantId: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: "tenant_admin",
    },
    invitedBy: {
      type: String,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    acceptedAt: {
      type: Date,
      default: null,
    },
    permissions: {
      type: [String],
      enum: PERMISSIONS,
      default: [],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

export type InviteDocument = InferSchemaType<typeof inviteSchema> & {
  _id: string;
};

export const InviteModel: Model<InferSchemaType<typeof inviteSchema>> =
  models.Invite || model("Invite", inviteSchema);
