/**
 * Career-site (website) analytics shape used by the Reports › Career Site screens.
 *
 * Visitor tracking is not wired up yet, so `emptyCareerSiteStats` returns a
 * zeroed snapshot. Once page-view tracking exists, build this same shape from
 * the stored visits and the screens will render it unchanged.
 */

export type TrafficSourceKey = "direct" | "organic" | "referral" | "social";

export type CareerSiteTotals = {
  visitors: number;
  pageViews: number;
  avgSessionSeconds: number;
  bounceRate: number;
};

export type CareerSiteStats = {
  connected: boolean;
  totals: CareerSiteTotals;
  previous: CareerSiteTotals;
  daily: { date: string; label: string; visitors: number }[];
  topPages: { label: string; value: number }[];
  sources: { key: TrafficSourceKey; value: number }[];
  locations: { label: string; value: number }[];
  devices: { desktop: number; mobile: number; tablet: number };
  os: { key: "windows" | "android" | "ios" | "macos" | "linux"; label: string; value: number }[];
  referrers: { domain: string; value: number }[];
};

export const TRAFFIC_SOURCE_META: Record<TrafficSourceKey, { label: string; color: string }> = {
  direct: { label: "Direct", color: "#7C4DFF" },
  organic: { label: "Organic Search", color: "#5EEAD4" },
  referral: { label: "Referral", color: "#A78BFA" },
  social: { label: "Social", color: "#FBBF24" },
};

export function emptyCareerSiteStats(
  days: { date: string; label: string }[],
): CareerSiteStats {
  const zero: CareerSiteTotals = { visitors: 0, pageViews: 0, avgSessionSeconds: 0, bounceRate: 0 };
  return {
    connected: false,
    totals: zero,
    previous: zero,
    daily: days.map((d) => ({ ...d, visitors: 0 })),
    topPages: [
      { label: "Careers (Home)", value: 0 },
      { label: "Jobs", value: 0 },
      { label: "Job Details", value: 0 },
      { label: "Application Form", value: 0 },
    ],
    sources: (Object.keys(TRAFFIC_SOURCE_META) as TrafficSourceKey[]).map((key) => ({ key, value: 0 })),
    locations: [],
    devices: { desktop: 0, mobile: 0, tablet: 0 },
    os: [
      { key: "windows", label: "Windows", value: 0 },
      { key: "android", label: "Android", value: 0 },
      { key: "ios", label: "iOS", value: 0 },
      { key: "macos", label: "macOS", value: 0 },
    ],
    referrers: [],
  };
}

export function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}
