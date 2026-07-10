import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

import { PERMISSIONS } from "@/lib/permissions";

export const USER_ROLES = ["platform_admin", "tenant_admin", "employee"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["invited", "active"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      default: null,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      required: true,
    },
    tenantId: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: "invited",
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    permissions: {
      type: [String],
      enum: PERMISSIONS,
      default: [],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
    versionKey: false,
  },
);

export type UserDocument = InferSchemaType<typeof userSchema> & {
  _id: string;
};

export const UserModel: Model<InferSchemaType<typeof userSchema>> =
  models.User || model("User", userSchema);
