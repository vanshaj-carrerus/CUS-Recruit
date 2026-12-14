"use client";

import {
  PERMISSION_GROUPS,
  PERMISSION_PRESETS,
  type Permission,
} from "@/lib/permissions";

interface PermissionsSelectorProps {
  value: Permission[];
  onChange: (permissions: Permission[]) => void;
  disabled?: boolean;
  showPresets?: boolean;
  /** When true, empty selection is allowed (no access). */
  allowEmpty?: boolean;
}

function arraysEqual(a: Permission[], b: Permission[]) {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((item, index) => item === sortedB[index]);
}

function CheckIcon() {
  return (
    <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function PermissionsSelector({
  value,
  onChange,
  disabled,
  showPresets = true,
  allowEmpty = false,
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
  const isNoAccess = value.length === 0;

  const PRESET_BTN = (active: boolean) =>
    `flex h-[40px] items-center justify-center rounded-lg border px-2 text-center text-[11.5px] font-semibold transition ${
      active
        ? "border-transparent bg-[#EEEAFD] text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]"
        : "border-border bg-surface text-foreground hover:border-[#D9CCFF] dark:hover:border-[#9365FF]/50"
    } ${disabled ? "cursor-not-allowed opacity-60" : ""}`;

  return (
    <div className="space-y-5">
      {showPresets && (
        <div>
          <p className="text-[12px] font-semibold text-foreground">Quick presets</p>
          <div className={`mt-2.5 grid gap-2 ${allowEmpty ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
            {PERMISSION_PRESETS.map((preset) => (
              <button
                key={preset.key}
                type="button"
                title={preset.description}
                disabled={disabled}
                onClick={() => onChange([...preset.permissions])}
                className={PRESET_BTN(activePreset?.key === preset.key)}
              >
                {preset.label}
              </button>
            ))}
            {allowEmpty && (
              <button
                type="button"
                title="Nothing enabled"
                disabled={disabled}
                onClick={() => onChange([])}
                className={PRESET_BTN(isNoAccess)}
              >
                No access
              </button>
            )}
          </div>
        </div>
      )}

      <div className="space-y-1">
        {PERMISSION_GROUPS.map((group) => {
          const checked = value.includes(group.permission);

          return (
            <label
              key={group.key}
              className={`flex cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2 transition ${
                checked ? "bg-[#F3F0FE] dark:bg-[#9365FF]/12" : "hover:bg-muted/60"
              } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={() => toggle(group.permission)}
                className="sr-only"
              />
              <span
                className={`mt-[3px] grid h-[14px] w-[14px] shrink-0 place-content-center rounded-[3px] border transition ${
                  checked ? "border-[#9365FF] bg-[#9365FF] text-white" : "border-foreground/25 bg-surface"
                }`}
              >
                {checked && <CheckIcon />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-semibold text-foreground">{group.label}</span>
                <span className="mt-0.5 block text-[10.5px] leading-snug text-foreground/55">
                  {group.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {value.length === 0 && !allowEmpty && (
        <p className="rounded-lg border border-dashed border-warning/35 bg-[var(--warning-bg)] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-warning">
          Select at least one permission so this employee can access your workspace.
        </p>
      )}
    </div>
  );
}
