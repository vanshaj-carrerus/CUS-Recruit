import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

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
