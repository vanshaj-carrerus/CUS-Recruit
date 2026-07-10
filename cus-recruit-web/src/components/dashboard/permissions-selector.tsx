"use client";

import type { ReactNode } from "react";

import {
  ALL_PERMISSIONS,
  PERMISSION_GROUPS,
  PERMISSION_PRESETS,
  type Permission,
} from "@/lib/permissions";

interface PermissionsSelectorProps {
  value: Permission[];
  onChange: (permissions: Permission[]) => void;
  disabled?: boolean;
  showPresets?: boolean;
}

const PERMISSION_ICONS: Record<(typeof PERMISSION_GROUPS)[number]["key"], ReactNode> = {
  jobs: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  applications: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  offer_letters: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  onboarding: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  ),
  team: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  career_site: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
    </svg>
  ),
};

function arraysEqual(a: Permission[], b: Permission[]) {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((item, index) => item === sortedB[index]);
}

function CheckIcon() {
  return (
    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function PermissionsSelector({
  value,
  onChange,
  disabled,
  showPresets = true,
}: PermissionsSelectorProps) {
  const toggle = (permission: Permission) => {
    if (disabled) return;
    if (value.includes(permission)) {
      onChange(value.filter((item) => item !== permission));
      return;
    }
    onChange([...value, permission]);
  };

  const activePreset = PERMISSION_PRESETS.find((preset) =>
    arraysEqual(value, preset.permissions),
  );

  return (
    <div className="space-y-4">
      {showPresets && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium uppercase tracking-wider text-foreground/45">
              Quick presets
            </p>
            {value.length > 0 && (
              <span className="text-xs text-foreground/40">
                {value.length} of {ALL_PERMISSIONS.length} enabled
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {PERMISSION_PRESETS.map((preset) => {
              const isActive = activePreset?.key === preset.key;

              return (
                <button
                  key={preset.key}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange([...preset.permissions])}
                  className={`rounded-full border px-3 py-1.5 text-left transition ${
                    isActive
                      ? "border-primary/40 bg-secondary text-primary shadow-[inset_0_0_0_1px_rgba(79,70,229,0.12)]"
                      : "border-border bg-white text-foreground/65 hover:border-primary/25 hover:bg-secondary/50"
                  } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
                >
                  <span className="block text-xs font-semibold">{preset.label}</span>
                  <span className="block text-[10px] text-foreground/40">{preset.description}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-2">
        {PERMISSION_GROUPS.map((group) => {
          const checked = value.includes(group.permission);

          return (
            <label
              key={group.key}
              className={`group relative flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-all duration-200 ${
                checked
                  ? "border-primary/35 bg-secondary/80 shadow-[0_0_0_1px_rgba(79,70,229,0.08)]"
                  : "border-border bg-white hover:border-foreground/15 hover:bg-muted/30"
              } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
            >
              {checked && (
                <span className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-primary" />
              )}

              <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={() => toggle(group.permission)}
                className="sr-only"
              />

              <span
                className={`mt-0.5 grid h-[18px] w-[18px] shrink-0 place-content-center rounded-[5px] border-2 transition-all duration-200 ${
                  checked
                    ? "border-primary bg-primary text-white"
                    : "border-foreground/20 bg-white group-hover:border-primary/40"
                }`}
              >
                {checked && <CheckIcon />}
              </span>

              <span
                className={`grid h-9 w-9 shrink-0 place-content-center rounded-lg transition-colors ${
                  checked
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-foreground/40 group-hover:text-foreground/55"
                }`}
              >
                {PERMISSION_ICONS[group.key]}
              </span>

              <span className="min-w-0 flex-1 pt-0.5">
                <span className="block text-sm font-semibold text-foreground">
                  {group.label}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-foreground/50">
                  {group.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {value.length === 0 && (
        <p className="rounded-lg border border-dashed border-amber-200 bg-amber-50/60 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800">
          Select at least one permission so this employee can access your workspace.
        </p>
      )}
    </div>
  );
}
