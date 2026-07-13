"use client";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useTheme } from "@/components/theme/theme-provider";

export function ThemeSettingsPanel() {
  const { preference, resolvedTheme } = useTheme();

  const preferenceLabel =
    preference === "system" ? "System" : preference === "dark" ? "Dark" : "Light";

  return (
    <section className="surface-elevated relative overflow-hidden rounded-2xl">
      <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-10 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent" />

      <div className="relative p-6 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="page-eyebrow">Appearance</p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
              Theme
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground/55">
              Choose light, dark, or follow your system setting. Currently showing{" "}
              <span className="font-medium text-foreground">{resolvedTheme}</span> mode
              {preference === "system" ? " (from system)" : ""}.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary shadow-[0_0_0_1px_rgba(var(--primary-shadow),0.06)]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-40" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
            </span>
            {preferenceLabel}
          </span>
        </div>

        <div className="mt-7">
          <ThemeToggle />
        </div>
      </div>
    </section>
  );
}
