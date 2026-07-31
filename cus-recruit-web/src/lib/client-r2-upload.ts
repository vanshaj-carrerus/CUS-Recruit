"use client";

export type R2UploadResult = {
  fileKey: string;
  publicUrl: string;
};

/**
 * Get a short-lived presigned URL, then PUT the file directly to Cloudflare R2.
 */
export async function uploadFileToR2(
  file: File,
  options?: { folder?: string },
): Promise<R2UploadResult> {
  const res = await fetch("/api/upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type || "application/octet-stream",
      folder: options?.folder,
    }),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error ?? "Failed to create upload URL");
  }

  const { uploadUrl, fileKey, publicUrl } = (await res.json()) as {
    uploadUrl: string;
    fileKey: string;
    publicUrl: string;
  };

  const uploadRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
    },
    body: file,
  });

  if (!uploadRes.ok) {
    throw new Error("Failed to upload file to R2");
  }

  return { fileKey, publicUrl };
}
