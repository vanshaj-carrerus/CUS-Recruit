import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

import {
  BLOCK_TYPES,
  CAREER_SITE_STATUSES,
  FONT_FAMILIES,
  PAGE_TYPES,
} from "@/lib/career-site/types";

const blockStylesSchema = new Schema(
  {
    fontFamily: { type: String, enum: FONT_FAMILIES },
    fontSize: { type: String },
    fontWeight: { type: String },
    fontStyle: { type: String },
    textAlign: { type: String },
    textColor: { type: String },
    textShadow: { type: String },
    lineHeight: { type: String },
    letterSpacing: { type: String },
    textTransform: { type: String },
    paddingTop: { type: String },
    paddingBottom: { type: String },
    paddingLeft: { type: String },
    paddingRight: { type: String },
    marginTop: { type: String },
    marginBottom: { type: String },
    maxWidth: { type: String },
    width: { type: String },
    backgroundColor: { type: String },
    backgroundImage: { type: String },
    backgroundSize: { type: String },
    backgroundPosition: { type: String },
    backgroundAttachment: { type: String },
    backgroundRepeat: { type: String },
    borderRadius: { type: String },
    borderWidth: { type: String },
    borderColor: { type: String },
    borderStyle: { type: String },
    minHeight: { type: String },
    gap: { type: String },
  },
  { _id: false },
);

const careerSiteBlockSchema = new Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: BLOCK_TYPES, required: true },
    label: { type: String },
    content: { type: Schema.Types.Mixed, default: {} },
    styles: { type: blockStylesSchema, default: {} },
    stylesByViewport: { type: Schema.Types.Mixed, default: undefined },
    contentByViewport: { type: Schema.Types.Mixed, default: undefined },
    children: { type: [Schema.Types.Mixed], default: undefined },
  },
  { _id: false },
);

const careerSitePageSchema = new Schema(
  {
    id: { type: String, required: true },
    slug: { type: String, required: true },
    title: { type: String, required: true },
    icon: { type: String, default: "file" },
    pageType: { type: String, enum: PAGE_TYPES, default: "custom" },
    blocks: { type: [careerSiteBlockSchema], default: [] },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false },
);

const careerSiteThemeSchema = new Schema(
  {
    primaryColor: { type: String, default: "#4f46e5" },
    secondaryColor: { type: String, default: "#eef2ff" },
    backgroundColor: { type: String, default: "#ffffff" },
    textColor: { type: String, default: "#0f172a" },
    headingFont: { type: String, enum: FONT_FAMILIES, default: "sans" },
    bodyFont: { type: String, enum: FONT_FAMILIES, default: "sans" },
    logoUrl: { type: String, default: "" },
    logoAlt: { type: String, default: "Company logo" },
    showHeader: { type: Boolean, default: true },
    showNav: { type: Boolean, default: true },
    headerSticky: { type: Boolean, default: true },
    showFooter: { type: Boolean, default: true },
    footerText: { type: String, default: "Join our team and help build the future." },
    footerShowPrivacy: { type: Boolean, default: true },
  },
  { _id: false },
);

const careerSiteSnapshotSchema = new Schema(
  {
    pages: { type: [careerSitePageSchema], default: [] },
    theme: { type: careerSiteThemeSchema, default: () => ({}) },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const careerSiteSchema = new Schema(
  {
    tenantId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    status: {
      type: String,
      enum: CAREER_SITE_STATUSES,
      default: "draft",
    },
    draft: {
      type: careerSiteSnapshotSchema,
      required: true,
    },
    published: {
      type: careerSiteSnapshotSchema,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export type CareerSiteDocument = InferSchemaType<typeof careerSiteSchema> & {
  _id: string;
};

export const CareerSiteModel: Model<InferSchemaType<typeof careerSiteSchema>> =
  models.CareerSite || model("CareerSite", careerSiteSchema);
