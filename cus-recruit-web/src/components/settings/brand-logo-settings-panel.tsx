"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { useSession } from "@/hooks/use-session";
import { uploadFileToR2 } from "@/lib/client-r2-upload";
import { btnPrimary, btnSecondary } from "@/lib/ui";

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
    <section className="surface-elevated relative overflow-hidden rounded-2xl">
      <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-10 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent" />

      <div className="relative p-6 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="page-eyebrow">Branding</p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
              Company logo
            </h2>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-foreground/55">
              Upload your company logo for the hiring workspace. PNG or JPG
              works best. Max 2MB.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
            {logoUrl ? "Logo set" : "No logo"}
          </span>
        </div>

        {loading ? (
          <p className="mt-7 text-sm text-foreground/50">Loading logo settings...</p>
        ) : (
          <div className="mt-7 space-y-5">
            <div className="flex flex-wrap items-center gap-5">
              <div className="grid h-24 w-24 place-content-center overflow-hidden rounded-2xl border border-border bg-surface">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={`${tenant?.name ?? "Company"} logo`}
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <span className="text-xs font-medium text-foreground/35">
                    Preview
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-3">
                <input
                  ref={inputRef}
                  type="file"
                  accept={ACCEPTED_TYPES.join(",")}
                  className="hidden"
                  onChange={(event) => void handleFileChange(event)}
                />
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => inputRef.current?.click()}
                    className={btnPrimary}
                  >
                    {uploading
                      ? "Uploading..."
                      : saving
                        ? "Saving..."
                        : logoUrl
                          ? "Replace logo"
                          : "Upload logo"}
                  </button>
                  {logoUrl ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void persistLogoUrl(null)}
                      className={btnSecondary}
                    >
                      Remove logo
                    </button>
                  ) : null}
                </div>
                <p className="text-xs text-foreground/45">
                  Recommended: square or wide logo on a transparent background.
                </p>
              </div>
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            {success ? <p className="text-sm text-success">{success}</p> : null}
          </div>
        )}
      </div>
    </section>
  );
}
