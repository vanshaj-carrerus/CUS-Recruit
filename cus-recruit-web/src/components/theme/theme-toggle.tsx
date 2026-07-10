"use client";

import { useTheme } from "@/components/theme/theme-provider";
import type { ThemePreference } from "@/lib/theme";

const options: { value: ThemePreference; label: string; description: string }[] = [
  {
    value: "system",
    label: "System",
    description: "Match your device appearance",
  },
  {
    value: "light",
    label: "Light",
    description: "Bright workspace with soft accents",
  },
  {
    value: "dark",
    label: "Dark",
    description: "Low-light friendly interface",
  },
];

export function ThemeToggle() {
  const { preference, setPreference } = useTheme();

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {options.map((option) => {
        const active = preference === option.value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setPreference(option.value)}
            className={`rounded-xl border px-4 py-3 text-left transition ${
              active
                ? "border-primary/40 bg-secondary shadow-[0_4px_16px_-8px_rgba(79,70,229,0.35)]"
                : "border-border bg-surface hover:border-primary/20 hover:bg-muted"
            }`}
          >
            <p className={`text-sm font-semibold ${active ? "text-primary" : "text-foreground"}`}>
              {option.label}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-foreground/55">
              {option.description}
            </p>
          </button>
        );
      })}
    </div>
  );
}
