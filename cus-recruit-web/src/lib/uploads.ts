import {
  DeleteObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { GridFSBucket, ObjectId } from "mongodb";

import { connectToDatabase } from "@/lib/mongodb";
import { getR2KeyFromPublicUrl, getR2PublicUrl, r2 } from "@/lib/r2";

const MAX_RESUME_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_ADDITIONAL_BYTES = 15 * 1024 * 1024;

const BUCKET_NAME = "uploads";
const UPLOAD_URL_PATTERN = /^\/api\/uploads\/([a-f0-9]{24})/i;

// Legacy GridFS support for files uploaded before R2 migration.
async function getUploadsBucket() {
  const connection = await connectToDatabase();
  const db = connection.connection.db;
  if (!db) {
    throw new Error("Database connection is not ready.");
  }
  return new GridFSBucket(db, { bucketName: BUCKET_NAME });
}

async function saveUploadFile(
  file: File,
  options: { maxBytes: number; label: string; folder: string },
) {
  if (!file.name) {
    return "";
  }

  if (file.size > options.maxBytes) {
    throw new Error(
      `${options.label} is too large. Max size is ${Math.round(options.maxBytes / (1024 * 1024))}MB.`,
    );
  }

  if (!process.env.R2_BUCKET_NAME || !process.env.NEXT_PUBLIC_R2_PUBLIC_URL) {
    throw new Error("R2 storage is not configured.");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const fileKey = `${options.folder}/${Date.now()}-${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: fileKey,
      Body: buffer,
      ContentType: file.type || "application/octet-stream",
    }),
  );

  return getR2PublicUrl(fileKey);
}

export async function saveResumeFile(file: File) {
  return saveUploadFile(file, {
    maxBytes: MAX_RESUME_BYTES,
    label: "Resume",
    folder: "resumes",
  });
}

export async function saveAdditionalFile(file: File) {
  return saveUploadFile(file, {
    maxBytes: MAX_ADDITIONAL_BYTES,
    label: "Additional file",
    folder: "additional",
  });
}

export async function saveVideoFile(file: File) {
  return saveUploadFile(file, {
    maxBytes: MAX_VIDEO_BYTES,
    label: "Video",
    folder: "videos",
  });
}

async function deleteR2File(url: string) {
  const fileKey = getR2KeyFromPublicUrl(url);
  if (!fileKey || !process.env.R2_BUCKET_NAME) {
    return false;
  }

  try {
    await r2.send(
      new DeleteObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: fileKey,
      }),
    );
    return true;
  } catch {
    return false;
  }
}

async function deleteGridFsFile(url: string) {
  const match = url.match(UPLOAD_URL_PATTERN);
  if (!match) {
    return;
  }

  try {
    const bucket = await getUploadsBucket();
    await bucket.delete(new ObjectId(match[1]));
  } catch {
    // File may already be missing.
  }
}

export async function deleteUploadedFile(url: string) {
  if (!url) return;

  const deletedFromR2 = await deleteR2File(url);
  if (deletedFromR2) return;

  await deleteGridFsFile(url);
}
