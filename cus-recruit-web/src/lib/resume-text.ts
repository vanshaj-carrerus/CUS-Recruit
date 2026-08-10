import { GetObjectCommand } from "@aws-sdk/client-s3";

import { getR2KeyFromPublicUrl, r2 } from "@/lib/r2";

const MAX_TEXT_CHARS = 40_000;

function extensionOf(nameOrUrl: string) {
  const clean = nameOrUrl.split("?")[0]?.toLowerCase() ?? "";
  const match = clean.match(/\.([a-z0-9]+)$/);
  return match?.[1] ?? "";
}
function sniffMime(buffer: Buffer, hint?: string) {
  const hinted = (hint ?? "").toLowerCase();
  if (hinted.includes("pdf") || buffer.subarray(0, 5).toString("utf8") === "%PDF-") {
    return "application/pdf";
  }
  if (
    hinted.includes("wordprocessingml") ||
    hinted.includes("docx") ||
    (buffer[0] === 0x50 && buffer[1] === 0x4b)
  ) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  if (hinted.startsWith("text/") || hinted.includes("plain")) {
    return "text/plain";
  }
  return hinted || "application/octet-stream";
}

async function extractPdfText(buffer: Buffer): Promise<string> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const result = await extractText(pdf, { mergePages: true });
  return result.text;
}

async function extractDocxText(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value ?? "";
}

export async function extractTextFromResumeBuffer(
  buffer: Buffer,
  options?: { contentType?: string; fileName?: string },
): Promise<string> {
  const ext = extensionOf(options?.fileName ?? "");
  const mime = sniffMime(buffer, options?.contentType ?? ext);

  let text = "";
  try {
    if (mime.includes("pdf") || ext === "pdf") {
      text = await extractPdfText(buffer);
    } else if (
      mime.includes("wordprocessingml") ||
      ext === "docx"
    ) {
      text = await extractDocxText(buffer);
    } else if (mime.startsWith("text/") || ext === "txt" || ext === "md") {
      text = buffer.toString("utf8");
    } else if (ext === "doc") {
      // Legacy .doc is not reliably parseable here.
      text = "";
    } else {
      // Last resort: attempt PDF then plain text.
      try {
        text = await extractPdfText(buffer);
      } catch {
        text = buffer.toString("utf8");
      }
    }
  } catch (error) {
    console.warn("[resume-text] extraction failed", error);
    text = "";
  }

  return text.replace(/\u0000/g, "").replace(/\s+/g, " ").trim().slice(0, MAX_TEXT_CHARS);
}

async function readR2Object(fileKey: string): Promise<{ buffer: Buffer; contentType: string } | null> {
  if (!process.env.R2_BUCKET_NAME) return null;

  const response = await r2.send(
    new GetObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: fileKey,
    }),
  );

  if (!response.Body) return null;
  const bytes = await response.Body.transformToByteArray();
  return {
    buffer: Buffer.from(bytes),
    contentType: response.ContentType ?? "application/octet-stream",
  };
}

export async function loadResumeBuffer(
  resumeUrl: string,
): Promise<{ buffer: Buffer; contentType: string; fileName: string } | null> {
  if (!resumeUrl) return null;

  const fileKey = getR2KeyFromPublicUrl(resumeUrl);
  if (fileKey) {
    try {
      const object = await readR2Object(fileKey);
      if (object) {
        return {
          ...object,
          fileName: fileKey.split("/").pop() ?? fileKey,
        };
      }
    } catch (error) {
      console.warn("[resume-text] R2 get failed, trying public fetch", error);
    }
  }

  try {
    const response = await fetch(resumeUrl);
    if (!response.ok) return null;
    const buffer = Buffer.from(await response.arrayBuffer());
    return {
      buffer,
      contentType: response.headers.get("content-type") ?? "application/octet-stream",
      fileName: resumeUrl.split("/").pop() ?? "resume",
    };
  } catch (error) {
    console.warn("[resume-text] public fetch failed", error);
    return null;
  }
}

export async function extractResumeTextFromUrl(resumeUrl: string): Promise<string> {
  const loaded = await loadResumeBuffer(resumeUrl);
  if (!loaded) return "";
  return extractTextFromResumeBuffer(loaded.buffer, {
    contentType: loaded.contentType,
    fileName: loaded.fileName,
  });
}
