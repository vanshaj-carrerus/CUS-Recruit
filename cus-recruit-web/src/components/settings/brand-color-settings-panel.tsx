"use client";

import { useEffect, useMemo, useState } from "react";

import { useSession } from "@/hooks/use-session";
import { btnPrimary, btnSecondary } from "@/lib/ui";
import {
  DEFAULT_TENANT_THEME_COLOR,
  normalizeHexColor,
  resolveTenantThemeColor,
} from "@/lib/tenant-theme";

function toColorInputValue(color: string) {
  return normalizeHexColor(color) ?? DEFAULT_TENANT_THEME_COLOR;
}

export function BrandColorSettingsPanel() {
  const { user, tenant, refresh } = useSession();
  const [color, setColor] = useState(DEFAULT_TENANT_THEME_COLOR);
  const [savedColor, setSavedColor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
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
          throw new Error(payload.message ?? "Failed to load theme settings.");
        }

        if (cancelled) return;

        const resolved = resolveTenantThemeColor(payload.themeColor);
        setColor(resolved);
        setSavedColor(payload.themeColor ?? null);
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load theme settings.",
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
    if (!tenant?.themeColor) return;
    const resolved = resolveTenantThemeColor(tenant.themeColor);
    setColor(resolved);
    setSavedColor(tenant.themeColor);
  }, [tenant?.themeColor]);

  const normalizedColor = useMemo(() => normalizeHexColor(color), [color]);
  const hasChanges = Boolean(
    normalizedColor &&
      resolveTenantThemeColor(savedColor) !== normalizedColor,
  );
  const isDefault = !savedColor;

  if (!isAdmin) {
    return null;
  }

  const handleSave = async () => {
    if (!normalizedColor) {
      setError("Enter a valid hex color (for example, #9333ea).");
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    const nextThemeColor =
      normalizedColor === DEFAULT_TENANT_THEME_COLOR ? null : normalizedColor;

    try {
      const response = await fetch("/api/tenant/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ themeColor: nextThemeColor }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to save theme color.");
      }

      setSavedColor(payload.themeColor ?? null);
      setColor(resolveTenantThemeColor(payload.themeColor));
      setSuccess("Theme color saved for your entire workspace.");
      await refresh();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Failed to save theme color.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setColor(DEFAULT_TENANT_THEME_COLOR);
    setError(null);
    setSuccess(null);

    if (!savedColor) return;

    setSaving(true);

    try {
      const response = await fetch("/api/tenant/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ themeColor: null }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to reset theme color.");
      }

      setSavedColor(null);
      setColor(DEFAULT_TENANT_THEME_COLOR);
      setSuccess("Theme color reset to default purple.");
      await refresh();
    } catch (resetError) {
      setError(
        resetError instanceof Error ? resetError.message : "Failed to reset theme color.",
      );
    } finally {
      setSaving(false);
    }
  };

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
              Theme color
            </h2>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-foreground/55">
              Choose the accent color for your company dashboard. This applies to everyone
              in your workspace and defaults to purple when unset.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary shadow-[0_0_0_1px_rgba(var(--primary-shadow),0.06)]">
            <span
              className="h-3 w-3 rounded-full border border-primary/20"
              style={{ backgroundColor: toColorInputValue(color) }}
            />
            {isDefault ? "Default purple" : "Custom"}
          </span>
        </div>

        {loading ? (
          <p className="mt-7 text-sm text-foreground/50">Loading theme settings...</p>
        ) : (
          <div className="mt-7 space-y-5">
            <div className="grid gap-4 sm:grid-cols-[auto,1fr] sm:items-center">
              <label className="text-sm font-medium text-foreground/70" htmlFor="theme-color">
                Color
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  id="theme-color"
                  type="color"
                  value={toColorInputValue(color)}
                  onChange={(event) => {
                    setColor(event.target.value);
                    setError(null);
                    setSuccess(null);
                  }}
                  className="h-11 w-16 cursor-pointer rounded-xl border border-border bg-transparent p-1"
                />
                <input
                  type="text"
                  value={color}
                  onChange={(event) => {
                    setColor(event.target.value);
                    setError(null);
                    setSuccess(null);
                  }}
                  placeholder={DEFAULT_TENANT_THEME_COLOR}
                  className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none ring-primary/20 transition focus:ring-2"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface/70 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-foreground/45">
                Preview
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button type="button" className={btnPrimary}>
                  Primary button
                </button>
                <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  Accent badge
                </span>
                <span className="text-sm font-medium text-primary">Primary text</span>
              </div>
            </div>

            {error ? (
              <p className="text-sm text-destructive">{error}</p>
            ) : null}
            {success ? (
              <p className="text-sm text-success">{success}</p>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={saving || !hasChanges || !normalizedColor}
                className={btnPrimary}
              >
                {saving ? "Saving..." : "Save theme color"}
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={saving}
                className={btnSecondary}
              >
                Reset to default
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
