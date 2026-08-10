import { S3Client } from "@aws-sdk/client-s3";

export const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

/** Folders that must live under tenants/{tenantId}/ and require a logged-in company user. */
export const TENANT_SCOPED_UPLOAD_FOLDERS = [
  "tenant-docs",
  "email-attachments",
  "tenant-logos",
] as const;

export type TenantScopedUploadFolder =
  (typeof TENANT_SCOPED_UPLOAD_FOLDERS)[number];

export function isTenantScopedUploadFolder(
  folder: string,
): folder is TenantScopedUploadFolder {
  return (TENANT_SCOPED_UPLOAD_FOLDERS as readonly string[]).includes(folder);
}

export function getTenantUploadPrefix(tenantId: string, folder: string) {
  const safeTenantId = String(tenantId).replace(/[^a-zA-Z0-9_-]/g, "");
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "");
  return `tenants/${safeTenantId}/${safeFolder}`;
}

export function getR2PublicUrl(fileKey: string) {
  const base = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "").replace(/\/$/, "");
  return `${base}/${fileKey}`;
}

export function getR2KeyFromPublicUrl(url: string): string | null {
  const base = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "").replace(/\/$/, "");
  if (!base || !url.startsWith(`${base}/`)) {
    return null;
  }
  return url.slice(base.length + 1);
}

/** True when the public R2 URL belongs to this company's private upload prefix. */
export function isTenantOwnedR2Url(url: string, tenantId: string): boolean {
  const key = getR2KeyFromPublicUrl(url);
  if (!key) return false;
  const prefix = `tenants/${String(tenantId).replace(/[^a-zA-Z0-9_-]/g, "")}/`;
  return key.startsWith(prefix);
}
