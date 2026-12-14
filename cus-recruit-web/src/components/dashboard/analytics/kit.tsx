"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { DATE_RANGE_OPTIONS, type DateRangeKey } from "@/lib/analytics";

export const CARD =
  "rounded-2xl border border-transparent bg-surface dark:border-border";

export const PURPLE = "#9365FF";

/* ------------------------------------------------------------------ */
/* Icons                                                              */
/* ------------------------------------------------------------------ */

const PATHS = {
  grid: "M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z",
  briefcase: "M20 7H4a1 1 0 00-1 1v10a1 1 0 001 1h16a1 1 0 001-1V8a1 1 0 00-1-1zM16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2M3 13h18",
  users: "M17 20h5v-2a3 3 0 00-5.36-1.86M17 20H7m10 0v-2c0-.66-.13-1.28-.36-1.86M7 20H2v-2a3 3 0 015.36-1.86M7 20v-2c0-.66.13-1.28.36-1.86m0 0a5 5 0 019.28 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  chart: "M6 20V10m6 10V4m6 16v-7",
  calendar: "M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z",
  download: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4",
  chevronDown: "M6 9l6 6 6-6",
  chevronRight: "M9 6l6 6-6 6",
  search: "M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z",
  dots: "M12 6h.01M12 12h.01M12 18h.01",
  layers: "M12 3l9 5-9 5-9-5 9-5zm-9 10l9 5 9-5",
  check: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  x: "M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z",
  funnel: "M3 4h18l-7 8v6l-4 2v-8L3 4z",
  globe: "M12 21a9 9 0 100-18 9 9 0 000 18zm0 0c2.5-2.5 3.5-5.5 3.5-9S14.5 5.5 12 3m0 18c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3M3.5 9h17M3.5 15h17",
  device: "M9 21h6M12 17v4M4 5h16a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1z",
  share: "M8.7 13.3l6.6 3.4m0-9.4l-6.6 3.4M21 6a3 3 0 11-6 0 3 3 0 016 0zM9 12a3 3 0 11-6 0 3 3 0 016 0zm12 6a3 3 0 11-6 0 3 3 0 016 0z",
  megaphone: "M11 5.9V19a1 1 0 01-1.9.4L7 15H5a2 2 0 01-2-2v-2a2 2 0 012-2h2l7.5-4.5A1 1 0 0116 5.4v13.2a1 1 0 01-1.5.9L11 17",
  activity: "M3 12h4l3-8 4 16 3-8h4",
  gift: "M12 8v13m0-13H7.5a2.5 2.5 0 110-5C11 3 12 8 12 8zm0 0h4.5a2.5 2.5 0 100-5C13 3 12 8 12 8zM4 8h16v4H4V8zm1 4h14v9H5v-9z",
  plus: "M12 5v14m-7-7h14",
  clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  external: "M14 4h6v6m0-6l-9 9m7 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5",
  inbox: "M4 13h4l2 3h4l2-3h4M5 5h14l2 8v6H3v-6l2-8z",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  className = "h-4 w-4",
  strokeWidth = 1.8,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      aria-hidden
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={PATHS[name]} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Trend helpers                                                      */
/* ------------------------------------------------------------------ */

export type Trend = { text: string; direction: "up" | "down" | "flat" };

export function trendVs(current: number, previous: number): Trend {
  if (current === previous) return { text: "0%", direction: "flat" };
  if (previous === 0) return { text: `+${current}`, direction: "up" };
  const pct = Math.round(((current - previous) / previous) * 100);
  return {
    text: `${pct > 0 ? "+" : ""}${pct}%`,
    direction: pct >= 0 ? "up" : "down",
  };
}

export function TrendLine({ trend, suffix }: { trend: Trend; suffix: string }) {
  const color =
    trend.direction === "up"
      ? "text-[#16A34A] dark:text-emerald-400"
      : trend.direction === "down"
        ? "text-[#E5484D]"
        : "text-foreground/45";
  return (
    <p className="mt-2 flex items-center gap-1 text-[11px] text-foreground/45">
      <span className={`inline-flex items-center gap-0.5 font-semibold ${color}`}>
        {trend.direction === "up" ? (
          <svg className="h-2.5 w-2.5" viewBox="0 0 10 10" fill="currentColor" aria-hidden>
            <path d="M5 1l4 6H1z" />
          </svg>
        ) : trend.direction === "down" ? (
          <svg className="h-2.5 w-2.5" viewBox="0 0 10 10" fill="currentColor" aria-hidden>
            <path d="M5 9L1 3h8z" />
          </svg>
        ) : null}
        {trend.text}
      </span>
      {suffix}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Mini visuals inside stat cards                                     */
/* ------------------------------------------------------------------ */

export function MiniBars({ muted = false }: { muted?: boolean }) {
  const heights = [8, 11, 14, 18, 22];
  return (
    <div className="flex items-end gap-[3px]" aria-hidden>
      {heights.map((h, i) =>
        muted ? (
          <span
            key={i}
            className="h-[5px] w-[5px] rounded-full bg-foreground/12"
          />
        ) : (
          <span
            key={i}
            className="w-[5px] rounded-[2px] bg-[#9365FF]"
            style={{ height: h, opacity: 0.25 + i * 0.18 }}
          />
        ),
      )}
    </div>
  );
}

export function MiniWave() {
  return (
    <svg width="34" height="18" viewBox="0 0 34 18" fill="none" aria-hidden>
      <path
        d="M1 12c4 0 5-7 10-7s6 9 11 9 6-8 11-8"
        stroke={PURPLE}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StatCard({
  label,
  value,
  visual,
  footer,
  badge,
}: {
  label: string;
  value: ReactNode;
  visual?: ReactNode;
  footer?: ReactNode;
  badge?: ReactNode;
}) {
  return (
    <div className={`${CARD} flex min-h-[112px] flex-col px-5 py-4`}>
      <p className="text-[12px] font-medium text-foreground/60">{label}</p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="flex items-center gap-2">
          <p className="text-[26px] font-bold leading-none tracking-tight text-foreground tabular-nums">
            {value}
          </p>
          {badge}
        </div>
        {visual}
      </div>
      {footer}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Controls                                                           */
/* ------------------------------------------------------------------ */

function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  icon,
  align = "right",
}: {
  value: T;
  options: { key: T; label: string }[];
  onChange: (key: T) => void;
  icon?: IconName;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose(open, () => setOpen(false));
  const current = options.find((o) => o.key === value) ?? options[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-[12px] font-semibold text-foreground/80 transition hover:border-[#9365FF]/40"
      >
        {icon ? <Icon name={icon} className="h-3.5 w-3.5 text-foreground/55" /> : null}
        {current?.label}
        <Icon name="chevronDown" className="h-3 w-3 text-foreground/45" strokeWidth={2.2} />
      </button>
      {open ? (
        <div
          className={`absolute top-[calc(100%+6px)] z-30 min-w-[160px] overflow-hidden rounded-xl border border-border bg-surface p-1 shadow-[0_16px_40px_-12px_rgba(15,23,42,0.25)] ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {options.map((o) => (
            <button
              key={o.key}
              type="button"
              onClick={() => {
                onChange(o.key);
                setOpen(false);
              }}
              className={`block w-full rounded-lg px-3 py-2 text-left text-[12px] font-medium transition ${
                o.key === value
                  ? "bg-[#EEEAFD] text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]"
                  : "text-foreground/75 hover:bg-muted"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function RangeDropdown({
  value,
  onChange,
}: {
  value: DateRangeKey;
  onChange: (key: DateRangeKey) => void;
}) {
  return (
    <Dropdown
      value={value}
      icon="calendar"
      options={DATE_RANGE_OPTIONS.map((o) => ({ key: o.key, label: o.label }))}
      onChange={onChange}
    />
  );
}

export function ExportButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-[12px] font-semibold text-foreground/80 transition hover:border-[#9365FF]/40 hover:text-[#9365FF]"
    >
      <Icon name="download" className="h-3.5 w-3.5" />
      Export CSV
    </button>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  className = "w-[220px]",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <label
      className={`flex h-8 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-[12px] focus-within:border-[#9365FF]/50 ${className}`}
    >
      <Icon name="search" className="h-3.5 w-3.5 shrink-0 text-foreground/40" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-foreground outline-none placeholder:text-foreground/40"
      />
    </label>
  );
}

export function PillButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-semibold transition ${
        active
          ? "bg-[#9365FF] text-white shadow-[0_6px_14px_-6px_rgba(147,101,255,0.6)]"
          : "border border-border bg-surface text-foreground/75 hover:border-[#9365FF]/40 hover:text-[#9365FF]"
      }`}
    >
      {children}
    </button>
  );
}

export function SectionTitle({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-[18px] font-bold tracking-tight text-foreground">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-[12px] text-foreground/50">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function initials(name: string) {
  const parts = name.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}
