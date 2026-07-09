import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export async function saveResumeFile(file: File) {
  if (!file.name) {
    return "";
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filename = `${Date.now()}-${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  await writeFile(path.join(uploadsDir, filename), buffer);

  return `/uploads/${filename}`;
}
