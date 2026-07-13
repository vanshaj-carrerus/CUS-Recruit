import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_RESUME_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_ADDITIONAL_BYTES = 15 * 1024 * 1024;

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

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filename = `${Date.now()}-${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  await writeFile(path.join(uploadsDir, filename), buffer);

  return `/uploads/${filename}`;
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
