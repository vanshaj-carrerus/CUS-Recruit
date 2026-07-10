"use client";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useTheme } from "@/components/theme/theme-provider";

export function ThemeSettingsPanel() {
  const { preference, resolvedTheme } = useTheme();

  return (
    <section className="surface-card rounded-2xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="page-eyebrow">Appearance</p>
          <h2 className="mt-2 text-lg font-semibold tracking-tight text-foreground">Theme</h2>
          <p className="mt-1 max-w-xl text-sm text-foreground/55">
            Choose light, dark, or follow your system setting. Currently showing{" "}
            <span className="font-medium text-foreground">{resolvedTheme}</span> mode
            {preference === "system" ? " (from system)" : ""}.
          </p>
        </div>
        <span className="badge badge-neutral">
          {preference === "system" ? "System" : preference === "dark" ? "Dark" : "Light"}
        </span>
      </div>

      <div className="mt-6">
        <ThemeToggle />
      </div>
    </section>
  );
}
