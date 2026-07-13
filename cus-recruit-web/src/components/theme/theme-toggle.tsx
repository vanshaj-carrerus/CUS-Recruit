"use client";

import { useTheme } from "@/components/theme/theme-provider";
import type { ThemePreference } from "@/lib/theme";

const options: {
  value: ThemePreference;
  label: string;
  description: string;
}[] = [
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

function ThemePreview({ variant }: { variant: ThemePreference }) {
  const isDark = variant === "dark";
  const isSystem = variant === "system";

  return (
    <div
      className={`relative overflow-hidden rounded-xl border transition-transform duration-300 group-hover:scale-[1.02] ${
        isDark
          ? "border-white/10 bg-[#0c1020]"
          : isSystem
            ? "border-border/80 bg-linear-to-br from-[#f4f6fb] via-[#f4f6fb] to-[#12162a]"
            : "border-black/5 bg-[#f4f6fb]"
      }`}
      aria-hidden
    >
      <div
        className={`flex items-center gap-1 border-b px-2.5 py-1.5 ${
          isDark
            ? "border-white/10 bg-[#141828]"
            : isSystem
              ? "border-black/5 bg-white/70"
              : "border-black/5 bg-white"
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#f87171]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#fbbf24]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
      </div>

      <div className="grid grid-cols-[28%_1fr] gap-1.5 p-2">
        <div
          className={`space-y-1 rounded-md p-1.5 ${
            isDark ? "bg-white/5" : isSystem ? "bg-white/40" : "bg-white"
          }`}
        >
          <div className={`h-1 rounded-full ${isDark ? "bg-primary/70" : "bg-primary/50"}`} />
          <div className={`h-1 w-3/4 rounded-full ${isDark ? "bg-white/15" : "bg-black/10"}`} />
          <div className={`h-1 w-1/2 rounded-full ${isDark ? "bg-white/10" : "bg-black/5"}`} />
        </div>

        <div className="space-y-1.5">
          <div
            className={`h-5 rounded-md ${
              isDark
                ? "bg-linear-to-r from-primary/25 to-primary/5"
                : isSystem
                  ? "bg-linear-to-r from-primary/20 via-white/50 to-[#1a1f30]/60"
                  : "bg-linear-to-r from-primary/15 to-primary/5"
            }`}
          />
          <div className="grid grid-cols-2 gap-1">
            <div
              className={`h-4 rounded-md ${
                isDark ? "bg-white/10" : "bg-white shadow-sm shadow-black/5"
              }`}
            />
            <div
              className={`h-4 rounded-md ${
                isDark ? "bg-white/5" : isSystem ? "bg-[#1a1f30]/50" : "bg-black/5"
              }`}
            />
          </div>
        </div>
      </div>

      {isSystem && (
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-linear-to-b from-transparent via-primary/40 to-transparent" />
      )}
    </div>
  );
}

function ThemeIcon({ variant, active }: { variant: ThemePreference; active: boolean }) {
  const className = `h-4 w-4 transition-colors duration-200 ${
    active ? "text-primary" : "text-foreground/45 group-hover:text-foreground/70"
  }`;

  if (variant === "light") {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <circle cx="12" cy="12" r="4" />
        <path
          strokeLinecap="round"
          d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
        />
      </svg>
    );
  }

  if (variant === "dark") {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
        />
      </svg>
    );
  }

  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path strokeLinecap="round" d="M8 21h8M12 18v3" />
    </svg>
  );
}

export function ThemeToggle() {
  const { preference, setPreference } = useTheme();

  return (
    <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Theme preference">
      {options.map((option, index) => {
        const active = preference === option.value;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setPreference(option.value)}
            style={{ animationDelay: `${index * 60}ms` }}
            className={`animate-fade-up group relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-300 ${
              active
                ? "border-primary/45 bg-secondary shadow-[0_10px_28px_-12px_rgba(var(--primary-shadow),0.45)] ring-1 ring-primary/25"
                : "border-border/80 bg-surface/60 hover:-translate-y-0.5 hover:border-primary/25 hover:bg-muted/80 hover:shadow-[0_12px_28px_-16px_rgba(var(--primary-shadow),0.28)]"
            }`}
          >
            {active && (
              <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/70 to-transparent" />
            )}

            <ThemePreview variant={option.value} />

            <div className="mt-3 flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <ThemeIcon variant={option.value} active={active} />
                  <p
                    className={`text-sm font-semibold tracking-tight transition-colors ${
                      active ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {option.label}
                  </p>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-foreground/50">
                  {option.description}
                </p>
              </div>

              <span
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-content-center rounded-full border transition-all duration-300 ${
                  active
                    ? "scale-100 border-primary bg-primary text-primary-foreground shadow-[0_0_0_4px_rgba(var(--primary-shadow),0.15)]"
                    : "scale-90 border-border bg-transparent text-transparent group-hover:border-primary/30"
                }`}
              >
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
