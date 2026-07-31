import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const TENANT_STATUSES = ["active", "deactivated"] as const;
export type TenantStatus = (typeof TENANT_STATUSES)[number];

const tenantSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    status: {
      type: String,
      enum: TENANT_STATUSES,
      default: "active",
    },
    deactivatedAt: {
      type: Date,
      default: null,
    },
    themeColor: {
      type: String,
      default: null,
      trim: true,
    },
    logoUrl: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

export type TenantDocument = InferSchemaType<typeof tenantSchema> & {
  _id: string;
};

export const TenantModel: Model<InferSchemaType<typeof tenantSchema>> =
  models.Tenant || model("Tenant", tenantSchema);
