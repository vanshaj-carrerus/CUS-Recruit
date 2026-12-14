"use client";

import { useEffect, useMemo, useState } from "react";

import { useSession } from "@/hooks/use-session";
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

  const previewColor = toColorInputValue(color);

  return (
    <section>
      <h3 className="text-[14px] font-semibold text-foreground">Theme color</h3>
      <p className="mt-1 text-[12px] text-foreground/55">
        Choose the accent color for your company dashboard. This applies to everyone in your
        workspace and defaults to purple when unset.
      </p>

      {loading ? (
        <p className="mt-3 text-[12px] text-foreground/40">Loading theme settings...</p>
      ) : (
        <div className="mt-3 space-y-4">
          <div className="rounded-xl border border-border p-3 sm:p-4">
            <label htmlFor="theme-color-hex" className="text-[12px] font-semibold text-foreground">
              Color
            </label>
            <div className="mt-2 flex h-[34px] max-w-[360px] items-center gap-2.5 rounded-lg border border-border bg-surface px-2.5 focus-within:border-[#9365FF] focus-within:ring-[3px] focus-within:ring-[#9365FF]/15">
              <span
                className="relative h-[13px] w-[20px] shrink-0 overflow-hidden rounded-[3px]"
                style={{ background: previewColor }}
              >
                <input
                  type="color"
                  aria-label="Pick a color"
                  value={previewColor}
                  onChange={(event) => {
                    setColor(event.target.value);
                    setError(null);
                    setSuccess(null);
                  }}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </span>
              <input
                id="theme-color-hex"
                type="text"
                value={color}
                onChange={(event) => {
                  setColor(event.target.value);
                  setError(null);
                  setSuccess(null);
                }}
                placeholder={DEFAULT_TENANT_THEME_COLOR}
                className="min-w-0 flex-1 bg-transparent text-[12px] uppercase text-foreground outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-border p-3 sm:p-4">
            <p className="text-[12px] font-semibold text-foreground">Preview</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span
                className="inline-flex h-[30px] items-center rounded-lg px-3.5 text-[12px] font-medium text-white"
                style={{ background: previewColor }}
              >
                Primary button
              </span>
              <span
                className="inline-flex h-[26px] items-center rounded-full px-3 text-[11px] font-medium"
                style={{ background: `${previewColor}22`, color: previewColor }}
              >
                Accent badge
              </span>
              <span className="text-[12px] font-semibold text-foreground">Primary text</span>
            </div>
          </div>

          {error ? <p className="text-[12px] text-[#D93636] dark:text-[#F87171]">{error}</p> : null}
          {success ? <p className="text-[12px] text-[#1F8A50] dark:text-[#4ADE80]">{success}</p> : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || !hasChanges || !normalizedColor}
              className="h-[30px] rounded-lg bg-[#9365FF] px-3.5 text-[12px] font-medium text-white transition hover:bg-[#7f4dff] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save theme color"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className="h-[30px] rounded-lg border border-border bg-surface px-3.5 text-[12px] font-medium text-foreground transition hover:bg-muted disabled:opacity-60"
            >
              Reset to default
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
