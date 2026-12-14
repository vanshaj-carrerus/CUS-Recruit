import type { PipelineStage } from "@/lib/stages";

/**
 * Colours for pipeline stages in the redesigned Applications page.
 * - `dot`: small marker in dropdown menus
 * - `solid`: filled count bubble on a collapsed job row
 * - `pill`: soft stage pill in the list view
 */
export const STAGE_TONES: Record<PipelineStage, { dot: string; solid: string; pill: string }> = {
  applied: {
    dot: "bg-sky-300",
    solid: "bg-sky-500",
    pill: "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200",
  },
  screening: {
    dot: "bg-indigo-300",
    solid: "bg-violet-500",
    pill: "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200",
  },
  interview: {
    dot: "bg-lime-400",
    solid: "bg-amber-400",
    pill: "bg-lime-200/80 text-lime-900 dark:bg-lime-500/20 dark:text-lime-200",
  },
  offered: {
    dot: "bg-amber-300",
    solid: "bg-lime-500",
    pill: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200",
  },
  hired: {
    dot: "bg-emerald-400",
    solid: "bg-emerald-500",
    pill: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
  },
  on_hold: {
    dot: "bg-orange-200",
    solid: "bg-rose-400",
    pill: "bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-200",
  },
  rejected: {
    dot: "bg-rose-400",
    solid: "bg-rose-500",
    pill: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200",
  },
};

/** "14 days ago" -> "14d ago", "3 months ago" -> "3mo ago"; anything else is returned as-is. */
export function shortAgo(value: string, withSuffix = true) {
  const match = /^(\d+)\s+(minute|hour|day|week|month|year)s?\s+ago$/i.exec(value.trim());
  if (!match) return value;
  const units: Record<string, string> = { minute: "m", hour: "h", day: "d", week: "w", month: "mo", year: "y" };
  const short = `${match[1]}${units[match[2].toLowerCase()]}`;
  return withSuffix ? `${short} ago` : short;
}
