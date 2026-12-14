"use client";

import { useTheme } from "@/components/theme/theme-provider";
import type { ThemePreference } from "@/lib/theme";

const OPTIONS: { value: ThemePreference; label: string; description: string }[] = [
  { value: "system", label: "System", description: "Match your device appearance" },
  { value: "light", label: "Light", description: "Bright workspace with soft accents" },
  { value: "dark", label: "Dark", description: "Low-light friendly interface" },
];

function Dots() {
  return (
    <div className="flex gap-[3px]">
      <span className="h-[5px] w-[5px] rounded-full bg-[#F87171]" />
      <span className="h-[5px] w-[5px] rounded-full bg-[#FBBF24]" />
      <span className="h-[5px] w-[5px] rounded-full bg-[#34D399]" />
    </div>
  );
}

function Preview({ variant }: { variant: ThemePreference }) {
  if (variant === "dark") {
    return (
      <div className="h-[72px] rounded-md bg-[#16161C] p-2" aria-hidden>
        <Dots />
        <div className="mt-2.5 h-[5px] w-[30px] rounded-full bg-[#3A3A44]" />
        <div className="mt-2 flex gap-1.5">
          <span className="h-[9px] flex-[3] rounded-sm bg-[#2C2C35]" />
          <span className="h-[9px] flex-1 rounded-sm bg-[#2C2C35]" />
        </div>
        <div className="mt-1.5 flex gap-1.5">
          <span className="h-[9px] w-[34px] rounded-sm bg-[#2C2C35]" />
          <span className="h-[9px] flex-1 rounded-sm bg-[#2C2C35]" />
        </div>
      </div>
    );
  }

  if (variant === "light") {
    return (
      <div className="h-[72px] rounded-md bg-[#F3F4F6] p-2" aria-hidden>
        <Dots />
        <div className="mt-2.5 h-[5px] w-[30px] rounded-full bg-[#E1E3E8]" />
        <div className="mt-2 flex gap-1.5">
          <span className="h-[9px] flex-[3] rounded-sm bg-[#E1E3E8]" />
          <span className="h-[9px] flex-1 rounded-sm bg-[#E1E3E8]" />
        </div>
        <div className="mt-1.5 flex justify-end">
          <span className="h-[9px] w-[36%] rounded-sm bg-[#E1E3E8]" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-[72px] rounded-md bg-[#F3F4F6] p-2" aria-hidden>
      <Dots />
      <div className="mt-2.5 h-[5px] w-[30px] rounded-full bg-[#E1E3E8]" />
      <div className="mt-2 flex gap-1.5">
        <span className="h-[18px] flex-1 rounded-sm bg-linear-to-r from-[#EDEEF1] to-[#C9CBD1]" />
        <span className="h-[18px] flex-1 rounded-sm bg-linear-to-r from-[#5A5E6B] to-[#2E313A]" />
      </div>
    </div>
  );
}

export function WorkspaceThemeSection() {
  const { preference, setPreference, resolvedTheme } = useTheme();

  return (
    <section>
      <h3 className="text-[14px] font-semibold text-foreground">Theme</h3>
      <p className="mt-1 text-[12px] text-foreground/55">
        Choose light, dark, or follow your system setting. Currently showing{" "}
        <span className="font-semibold text-foreground">{resolvedTheme}</span> mode
        {preference === "system" ? " (from system)" : ""}.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Theme preference">
        {OPTIONS.map((option) => {
          const active = preference === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setPreference(option.value)}
              className={`rounded-xl border bg-surface p-2 text-left transition ${
                active
                  ? "border-[#9365FF] shadow-[0_0_0_3px_rgba(147,101,255,0.12)]"
                  : "border-border hover:border-[#D9CCFF] dark:hover:border-[#9365FF]/50"
              }`}
            >
              <Preview variant={option.value} />
              <div className="mt-2.5 flex items-start gap-2.5 px-1 pb-1">
                <span
                  className={`mt-[2px] grid h-[13px] w-[13px] shrink-0 place-content-center rounded-full border ${
                    active ? "border-[#9365FF]" : "border-foreground/25"
                  }`}
                >
                  {active && <span className="h-[7px] w-[7px] rounded-full bg-[#9365FF]" />}
                </span>
                <span>
                  <span className="block text-[12px] font-semibold text-foreground">{option.label}</span>
                  <span className="mt-0.5 block text-[10.5px] text-foreground/55">{option.description}</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
