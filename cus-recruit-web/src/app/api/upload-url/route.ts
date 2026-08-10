import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextResponse } from "next/server";

import { handleAuthError, requireTenantContext } from "@/lib/authz";
import {
  getR2PublicUrl,
  getTenantUploadPrefix,
  isTenantScopedUploadFolder,
  r2,
} from "@/lib/r2";

const ALLOWED_CONTENT_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
  "text/csv",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "application/octet-stream",
]);

export async function POST(request: Request) {
  try {
    const { filename, contentType, folder } = (await request.json()) as {
      filename?: string;
      contentType?: string;
      folder?: string;
    };

    if (!filename || !contentType) {
      return NextResponse.json(
        { error: "filename and contentType are required" },
        { status: 400 },
      );
    }

    if (!ALLOWED_CONTENT_TYPES.has(contentType)) {
      return NextResponse.json(
        { error: "Unsupported content type" },
        { status: 400 },
      );
    }

    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const requestedFolder =
      typeof folder === "string" && /^[a-z0-9_-]+$/i.test(folder)
        ? folder
        : "uploads";

    let fileKey: string;

    // Company workspace files are namespaced under tenants/{tenantId}/ so other
    // companies cannot guess or reuse another tenant's template/attachment URLs.
    if (isTenantScopedUploadFolder(requestedFolder)) {
      const { tenant } = await requireTenantContext();
      const prefix = getTenantUploadPrefix(String(tenant._id), requestedFolder);
      fileKey = `${prefix}/${Date.now()}-${safeName}`;
    } else {
      fileKey = `${requestedFolder}/${Date.now()}-${safeName}`;
    }

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: fileKey,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(r2, command, { expiresIn: 60 });

    return NextResponse.json({
      uploadUrl,
      fileKey,
      publicUrl: getR2PublicUrl(fileKey),
    });
  } catch (error) {
    const auth = handleAuthError(error);
    if (auth.status === 401 || auth.status === 403 || auth.status === 404) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    console.error("Failed to create upload URL:", error);
    return NextResponse.json(
      { error: "Failed to create upload URL" },
      { status: 500 },
    );
  }
}
