"use client";

import { useState } from "react";

import { uploadFileToR2 } from "@/lib/client-r2-upload";

type FileUploadProps = {
  folder?: string;
  accept?: string;
  onUploaded?: (publicUrl: string) => void;
};

export default function FileUpload({
  folder = "resumes",
  accept,
  onUploaded,
}: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const { publicUrl } = await uploadFileToR2(file, { folder });
      setUploadedUrl(publicUrl);
      onUploaded?.(publicUrl);
    } catch (err) {
      console.error("Upload error:", err);
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex max-w-md flex-col gap-4 rounded-lg border border-primary/15 bg-primary/5 p-4">
      <input
        type="file"
        accept={accept}
        onChange={(e) => setFile(e.target.files?.[0] || null)}
        className="text-sm text-foreground"
      />
      <button
        type="button"
        onClick={handleUpload}
        disabled={!file || uploading}
        className="rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:bg-secondary disabled:text-secondary-foreground"
      >
        {uploading ? "Uploading..." : "Upload File"}
      </button>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {uploadedUrl && (
        <p className="text-sm text-foreground/70">
          File URL:{" "}
          <a
            href={uploadedUrl}
            target="_blank"
            rel="noreferrer"
            className="underline text-primary"
          >
            {uploadedUrl}
          </a>
        </p>
      )}
    </div>
  );
}
