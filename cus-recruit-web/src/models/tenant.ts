import mongoose, { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const TENANT_STATUSES = ["active", "deactivated"] as const;
export type TenantStatus = (typeof TENANT_STATUSES)[number];

const emailTemplateSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, default: "General" },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    enabled: { type: Boolean, required: true, default: true },
    isCustom: { type: Boolean, required: true, default: false },
  },
  { _id: false, id: false },
);

const documentTemplateSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, default: "General" },
    description: { type: String, default: "", trim: true },
    content: { type: String, default: "" },
    fileUrl: { type: String, default: null, trim: true },
    fileName: { type: String, default: null, trim: true },
    mimeType: { type: String, default: null, trim: true },
    enabled: { type: Boolean, required: true, default: true },
    isCustom: { type: Boolean, required: true, default: false },
  },
  { _id: false, id: false },
);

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
    emailTemplates: {
      type: [emailTemplateSchema],
      default: undefined,
    },
    documentTemplates: {
      type: [documentTemplateSchema],
      default: undefined,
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

const TENANT_MODEL = "Tenant";

/**
 * Next.js/HMR can keep a stale Tenant model compiled before template fields existed.
 * Recompile when those paths are missing so company template saves are not stripped.
 */
function getTenantModel(): Model<InferSchemaType<typeof tenantSchema>> {
  const existing = models[TENANT_MODEL] as
    | Model<InferSchemaType<typeof tenantSchema>>
    | undefined;

  if (
    existing &&
    (!existing.schema.path("emailTemplates") ||
      !existing.schema.path("documentTemplates"))
  ) {
    delete models[TENANT_MODEL];
    delete (mongoose.connection.models as Record<string, unknown>)[
      TENANT_MODEL
    ];
  }

  return (
    (models[TENANT_MODEL] as Model<InferSchemaType<typeof tenantSchema>> | undefined) ||
    (model(TENANT_MODEL, tenantSchema) as unknown as Model<
      InferSchemaType<typeof tenantSchema>
    >)
  );
}

export const TenantModel = getTenantModel();
