"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { useSession } from "@/hooks/use-session";
import { uploadFileToR2 } from "@/lib/client-r2-upload";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export function BrandLogoSettingsPanel() {
  const { user, tenant, refresh } = useSession();
  const inputRef = useRef<HTMLInputElement>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isAdmin = user?.role === "tenant_admin";

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const loadSettings = async () => {
      try {
        const response = await fetch("/api/tenant/settings");
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.message ?? "Failed to load logo settings.");
        }

        if (!cancelled) {
          setLogoUrl(payload.logoUrl ?? null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load logo settings.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadSettings();

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  useEffect(() => {
    if (tenant?.logoUrl !== undefined) {
      setLogoUrl(tenant.logoUrl);
    }
  }, [tenant?.logoUrl]);

  if (!isAdmin) {
    return null;
  }

  const persistLogoUrl = async (nextUrl: string | null) => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/tenant/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logoUrl: nextUrl }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to save company logo.");
      }

      setLogoUrl(payload.logoUrl ?? null);
      setSuccess(
        nextUrl
          ? "Company logo saved for your workspace."
          : "Company logo removed.",
      );
      await refresh();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Failed to save company logo.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setSuccess(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Use a PNG, JPG, WebP, or GIF image.");
      return;
    }

    if (file.size > MAX_LOGO_BYTES) {
      setError("Logo is too large. Max size is 2MB.");
      return;
    }

    setUploading(true);

    try {
      const uploaded = await uploadFileToR2(file, { folder: "tenant-logos" });
      await persistLogoUrl(uploaded.publicUrl);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Failed to upload logo.",
      );
    } finally {
      setUploading(false);
    }
  };

  const busy = loading || uploading || saving;

  return (
    <section>
      <h3 className="text-[14px] font-semibold text-foreground">Company logo</h3>
      <p className="mt-1 text-[12px] text-foreground/55">
        Upload your company logo for the hiring workspace. PNG or JPG works best. Max 2MB.
      </p>

      {loading ? (
        <p className="mt-3 text-[12px] text-foreground/40">Loading logo settings...</p>
      ) : (
        <div className="mt-3 rounded-xl border border-border p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="grid h-[60px] w-[108px] place-content-center overflow-hidden rounded-lg border border-border bg-surface">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={`${tenant?.name ?? "Company"} logo`}
                  className="h-[60px] w-[108px] object-contain p-2"
                />
              ) : (
                <span className="text-[11px] text-foreground/40">No logo</span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_TYPES.join(",")}
                className="hidden"
                onChange={(event) => void handleFileChange(event)}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => inputRef.current?.click()}
                  className="h-[30px] rounded-lg bg-[#9365FF] px-3.5 text-[12px] font-medium text-white transition hover:bg-[#7f4dff] disabled:opacity-60"
                >
                  {uploading ? "Uploading..." : saving ? "Saving..." : logoUrl ? "Replace logo" : "Upload logo"}
                </button>
                {logoUrl ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void persistLogoUrl(null)}
                    className="h-[30px] rounded-lg border border-border bg-surface px-3.5 text-[12px] font-medium text-foreground transition hover:bg-muted disabled:opacity-60"
                  >
                    Remove logo
                  </button>
                ) : null}
              </div>
              <p className="mt-2 text-[10.5px] text-foreground/55">
                Recommended: square or wide logo on a transparent background.
              </p>
            </div>
          </div>

          {error ? <p className="mt-3 text-[12px] text-[#D93636] dark:text-[#F87171]">{error}</p> : null}
          {success ? <p className="mt-3 text-[12px] text-[#1F8A50] dark:text-[#4ADE80]">{success}</p> : null}
        </div>
      )}
    </section>
  );
}
