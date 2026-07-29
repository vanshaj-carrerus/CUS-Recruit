import { GridFSBucket, ObjectId } from "mongodb";

import { connectToDatabase } from "@/lib/mongodb";

const MAX_RESUME_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_ADDITIONAL_BYTES = 15 * 1024 * 1024;

const BUCKET_NAME = "uploads";
const UPLOAD_URL_PATTERN = /^\/api\/uploads\/([a-f0-9]{24})/i;

// Serverless production runtimes (e.g. AWS Lambda, Vercel) mount the app on a
// read-only filesystem, so writing to `public/uploads` works locally but fails
// in production. Files are stored in MongoDB GridFS instead, which is
// writable and persistent in every environment.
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
  options: { maxBytes: number; label: string },
) {
  if (!file.name) {
    return "";
  }

  if (file.size > options.maxBytes) {
    throw new Error(
      `${options.label} is too large. Max size is ${Math.round(options.maxBytes / (1024 * 1024))}MB.`,
    );
  }

  const bucket = await getUploadsBucket();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const buffer = Buffer.from(await file.arrayBuffer());

  const fileId = await new Promise<ObjectId>((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(safeName, {
      metadata: { contentType: file.type || "application/octet-stream" },
    });
    uploadStream.on("error", reject);
    uploadStream.on("finish", () => resolve(uploadStream.id));
    uploadStream.end(buffer);
  });

  return `/api/uploads/${fileId.toHexString()}/${encodeURIComponent(safeName)}`;
}

export async function saveResumeFile(file: File) {
  return saveUploadFile(file, { maxBytes: MAX_RESUME_BYTES, label: "Resume" });
}

export async function saveAdditionalFile(file: File) {
  return saveUploadFile(file, {
    maxBytes: MAX_ADDITIONAL_BYTES,
    label: "Additional file",
  });
}

export async function saveVideoFile(file: File) {
  return saveUploadFile(file, { maxBytes: MAX_VIDEO_BYTES, label: "Video" });
}

export async function deleteUploadedFile(url: string) {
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
