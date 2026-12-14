"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  TRAFFIC_SOURCE_META,
  formatDuration,
  type CareerSiteStats,
} from "@/lib/career-site-analytics";
import { CARD, Icon, trendVs } from "@/components/dashboard/analytics/kit";
import { AreaTrend, DonutWithLegend, GradientColumns } from "@/components/dashboard/analytics/viz";
import { CardHeader, DeltaBadge } from "@/components/dashboard/analytics/report-screens";

/* ------------------------------------------------------------------ */
/* Shared bits                                                        */
/* ------------------------------------------------------------------ */

function pct(value: number, total: number) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

export function TrackingNotice({ stats }: { stats: CareerSiteStats }) {
  if (stats.connected) return null;
  return (
    <div className="flex items-start gap-3 rounded-xl border border-[#DDD0FF] bg-[#F7F3FF] px-4 py-3 text-[12px] dark:border-[#9365FF]/30 dark:bg-[#9365FF]/10">
      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-content-center rounded-full bg-[#9365FF] text-[11px] font-bold text-white">
        i
      </span>
      <p className="text-foreground/70">
        <span className="font-semibold text-foreground">Career site tracking isn&apos;t connected yet.</span>{" "}
        These reports fill in automatically once visitor tracking is turned on for your career site.
      </p>
    </div>
  );
}

function SiteKpi({
  label,
  value,
  badge,
  upper = false,
}: {
  label: string;
  value: ReactNode;
  badge?: ReactNode;
  upper?: boolean;
}) {
  return (
    <div className={`${CARD} px-5 py-4`}>
      <p
        className={
          upper
            ? "text-[10px] font-semibold uppercase tracking-[0.08em] text-foreground/55"
            : "text-[11px] font-medium text-foreground/60"
        }
      >
        {label}
      </p>
      <div className={`mt-1.5 flex items-center gap-2 ${upper ? "" : "justify-between"}`}>
        <p className="text-[24px] font-bold leading-none tracking-tight text-foreground tabular-nums">
          {value}
        </p>
        {badge}
      </div>
    </div>
  );
}

function PercentBars({
  rows,
  icon,
  labelWidth = "w-[120px]",
}: {
  rows: { label: string; value: number; icon?: ReactNode }[];
  icon?: (row: { label: string }) => ReactNode;
  labelWidth?: string;
}) {
  const total = rows.reduce((s, r) => s + r.value, 0);
  return (
    <ul className="space-y-5">
      {rows.map((r) => {
        const p = pct(r.value, total);
        return (
          <li key={r.label} className="flex items-center gap-4 text-[12px]">
            <span className={`flex shrink-0 items-center gap-2.5 text-foreground/80 ${labelWidth}`}>
              {r.icon ?? icon?.(r)}
              <span className="truncate">{r.label}</span>
            </span>
            <span className="h-[7px] flex-1 rounded-full bg-[#F1EEFB] dark:bg-white/8">
              <span
                className="block h-full rounded-full bg-[#8B5CF6] transition-[width] duration-500"
                style={{ width: `${p}%` }}
              />
            </span>
            <span className="w-9 shrink-0 text-right font-bold text-foreground tabular-nums">{p}%</span>
          </li>
        );
      })}
    </ul>
  );
}

function EmptyList({ text }: { text: string }) {
  return (
    <p className="rounded-xl border border-dashed border-border bg-[#FAFAFD] px-4 py-8 text-center text-[12px] text-foreground/45 dark:bg-white/[0.02]">
      {text}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Visitors (Website Analytics)                                       */
/* ------------------------------------------------------------------ */

export function VisitorsScreen({ stats }: { stats: CareerSiteStats }) {
  const { totals, previous } = stats;
  const bounce = trendVs(totals.bounceRate, previous.bounceRate);
  const totalSources = stats.sources.reduce((s, x) => s + x.value, 0);

  return (
    <div className="space-y-5">
      <TrackingNotice stats={stats} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SiteKpi
          label="Total Visitors"
          value={totals.visitors.toLocaleString()}
          badge={<DeltaBadge {...trendVs(totals.visitors, previous.visitors)} />}
        />
        <SiteKpi
          label="Page Views"
          value={totals.pageViews.toLocaleString()}
          badge={<DeltaBadge {...trendVs(totals.pageViews, previous.pageViews)} />}
        />
        <SiteKpi
          label="Avg. Session Time"
          value={formatDuration(totals.avgSessionSeconds)}
          badge={<DeltaBadge {...trendVs(totals.avgSessionSeconds, previous.avgSessionSeconds)} />}
        />
        <SiteKpi
          label="Bounce Rate"
          value={`${totals.bounceRate}%`}
          badge={<DeltaBadge goodWhenUp={false} {...bounce} />}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className={`${CARD} p-6`}>
          <h3 className="mb-5 text-[14px] font-bold text-foreground">Visitor Trend</h3>
          <AreaTrend
            values={stats.daily.map((d) => d.visitors)}
            labels={stats.daily.map((d) => d.label)}
            unit="visitors"
          />
        </section>
        <section className={`${CARD} p-6`}>
          <h3 className="mb-7 text-[14px] font-bold text-foreground">Top Pages</h3>
          <PercentBars rows={stats.topPages} labelWidth="w-[130px]" />
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={`${CARD} p-6`}>
          <h3 className="mb-4 text-[14px] font-bold text-foreground">Visitors by Source</h3>
          <DonutWithLegend
            centerValue={totalSources.toLocaleString()}
            centerLabel="Total Visitors"
            segments={stats.sources.map((s) => ({
              label: TRAFFIC_SOURCE_META[s.key].label,
              value: s.value,
              color: TRAFFIC_SOURCE_META[s.key].color,
            }))}
          />
        </section>
        <section className={`${CARD} p-6`}>
          <h3 className="mb-6 text-[14px] font-bold text-foreground">Top Locations</h3>
          {stats.locations.length === 0 ? (
            <EmptyList text="Visitor locations will appear here once tracking is on." />
          ) : (
            <PercentBars
              rows={stats.locations}
              icon={() => (
                <svg className="h-3.5 w-3.5 text-foreground/45" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z" />
                  <circle cx="12" cy="9.5" r="2.5" />
                </svg>
              )}
            />
          )}
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Devices                                                            */
/* ------------------------------------------------------------------ */

const DEVICE_COLORS = { desktop: "#7C3AED", mobile: "#22D3EE", tablet: "#C084FC" };

function OsIcon({ os }: { os: CareerSiteStats["os"][number]["key"] }) {
  switch (os) {
    case "windows":
      return (
        <svg className="h-4 w-4" viewBox="0 0 16 16" aria-hidden>
          <path fill="#0A84FF" d="M0 2.2l6.5-.9v6.2H0zM7.3 1.2L16 0v7.5H7.3zM0 8.3h6.5v6.3L0 13.7zM7.3 8.3H16V16l-8.7-1.2z" />
        </svg>
      );
    case "android":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden>
          <path fill="#34A853" d="M6 18a1 1 0 001 1h1v3a1.5 1.5 0 003 0v-3h2v3a1.5 1.5 0 003 0v-3h1a1 1 0 001-1V8H6v10zM3.5 8A1.5 1.5 0 002 9.5v7a1.5 1.5 0 003 0v-7A1.5 1.5 0 003.5 8zm17 0A1.5 1.5 0 0019 9.5v7a1.5 1.5 0 003 0v-7A1.5 1.5 0 0020.5 8zM15.5 2.2l1.3-1.3-.7-.7-1.5 1.5A6 6 0 0012 1a6 6 0 00-2.6.7L7.9.2l-.7.7 1.3 1.3A5.5 5.5 0 006 7h12a5.5 5.5 0 00-2.5-4.8zM10 5H9V4h1v1zm5 0h-1V4h1v1z" />
        </svg>
      );
    case "ios":
      return (
        <svg className="h-4 w-4 text-foreground" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9a4.8 4.8 0 00-3.8-2c-1.6-.2-3.1.9-3.9.9s-2-.9-3.4-.9a5 5 0 00-4.2 2.6c-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.5 1.3 0 1.7-.8 3.2-.8s1.9.8 3.2.8 2.2-1.2 3-2.4a10 10 0 001.4-2.8 4.3 4.3 0 01-2.1-4.2zM13.9 5c.7-.8 1.2-2 1-3.1a4.4 4.4 0 00-2.9 1.5 4.1 4.1 0 00-1 3c1.1.1 2.2-.6 2.9-1.4z" />
        </svg>
      );
    case "macos":
      return (
        <span className="grid h-4 w-6 place-content-center rounded-[3px] bg-foreground/8 text-[6px] font-bold text-foreground/70">
          macOS
        </span>
      );
    default:
      return <span className="h-4 w-4 rounded bg-foreground/10" />;
  }
}

export function DevicesScreen({ stats }: { stats: CareerSiteStats }) {
  const { desktop, mobile, tablet } = stats.devices;
  const total = desktop + mobile + tablet;

  return (
    <div className="space-y-5">
      <TrackingNotice stats={stats} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SiteKpi
          upper
          label="Total Visitors"
          value={stats.totals.visitors.toLocaleString()}
          badge={<DeltaBadge {...trendVs(stats.totals.visitors, stats.previous.visitors)} />}
        />
        <SiteKpi upper label="Desktop" value={desktop.toLocaleString()} />
        <SiteKpi upper label="Mobile" value={mobile.toLocaleString()} />
        <SiteKpi upper label="Tablet" value={tablet.toLocaleString()} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={`${CARD} p-6`}>
          <h3 className="mb-4 text-[15px] font-bold text-foreground">Device Distribution</h3>
          <DonutWithLegend
            centerValue={total.toLocaleString()}
            centerLabel="VISITORS"
            segments={[
              { label: "Desktop", value: desktop, color: DEVICE_COLORS.desktop },
              { label: "Mobile", value: mobile, color: DEVICE_COLORS.mobile },
              { label: "Tablet", value: tablet, color: DEVICE_COLORS.tablet },
            ]}
          />
        </section>
        <section className={`${CARD} p-6`}>
          <h3 className="mb-8 text-[15px] font-bold text-foreground">Top Operating Systems</h3>
          <PercentBars
            labelWidth="w-[110px]"
            rows={stats.os.map((o) => ({
              label: o.label,
              value: o.value,
              icon: (
                <span className="grid w-6 place-content-center">
                  <OsIcon os={o.key} />
                </span>
              ),
            }))}
          />
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Traffic sources                                                    */
/* ------------------------------------------------------------------ */

type Granularity = "daily" | "weekly" | "monthly";

const SHARE_COLORS: Record<string, string> = {
  direct: "#0A6CFF",
  organic: "#38BDF8",
  referral: "#A855F7",
  social: "#FBBF24",
};

export function TrafficSourcesScreen({ stats }: { stats: CareerSiteStats }) {
  const [granularity, setGranularity] = useState<Granularity>("daily");

  const bars = useMemo(() => {
    const days = stats.daily;
    if (granularity === "daily") {
      return days.map((d) => ({ label: d.label, value: d.visitors }));
    }
    const groups = new Map<string, number>();
    days.forEach((d, i) => {
      const key =
        granularity === "weekly"
          ? days[i - (i % 7)].label
          : new Date(d.date).toLocaleDateString(undefined, { month: "short", year: "numeric" });
      groups.set(key, (groups.get(key) ?? 0) + d.visitors);
    });
    return [...groups.entries()].map(([label, value]) => ({ label, value }));
  }, [stats.daily, granularity]);

  const totalShare = stats.sources.reduce((s, x) => s + x.value, 0);
  const wave = stats.daily.map((d) => d.visitors);
  const waveMax = Math.max(...wave, 1);
  const wavePath = wave.length
    ? `M0,100 ${wave
        .map((v, i) => `L${(i / Math.max(wave.length - 1, 1)) * 200},${100 - (v / waveMax) * 70 - 10}`)
        .join(" ")} L200,100 Z`
    : "";

  return (
    <div className="space-y-5">
      <TrackingNotice stats={stats} />

      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <section className={`${CARD} relative flex min-h-[260px] flex-col overflow-hidden p-6`}>
          <span className="grid h-10 w-10 place-content-center rounded-xl bg-[#EEEAFD] text-[#7C3AED] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
            <svg className="h-4 w-4 -rotate-45" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M3 11l18-8-8 18-2-8-8-2z" />
            </svg>
          </span>
          <p className="mt-6 text-[12px] text-foreground/60">Total Visitors</p>
          <div className="mt-1 flex items-center gap-2">
            <p className="text-[34px] font-bold leading-none tracking-tight text-foreground tabular-nums">
              {stats.totals.visitors.toLocaleString()}
            </p>
            <DeltaBadge {...trendVs(stats.totals.visitors, stats.previous.visitors)} />
          </div>
          <svg
            viewBox="0 0 200 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] w-full"
            aria-hidden
          >
            <defs>
              <linearGradient id="traffic-wave" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9365FF" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#9365FF" stopOpacity="0.15" />
              </linearGradient>
            </defs>
            {stats.totals.visitors > 0 ? (
              <path d={wavePath} fill="url(#traffic-wave)" />
            ) : (
              <path d="M0,100 L0,85 C60,80 120,90 200,82 L200,100 Z" fill="url(#traffic-wave)" opacity="0.5" />
            )}
          </svg>
        </section>

        <section className={`${CARD} p-6`}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[15px] font-bold text-foreground">Traffic Over Time</h3>
            <div className="flex rounded-full bg-[#F1F1F6] p-1 dark:bg-white/6">
              {(["daily", "weekly", "monthly"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGranularity(g)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize transition ${
                    granularity === g
                      ? "bg-[#7C3AED] text-white"
                      : "text-foreground/60 hover:text-foreground"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <GradientColumns bars={bars} unit="visitors" />
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <section className={`${CARD} p-6`}>
          <h3 className="text-[15px] font-bold text-foreground">Visitor Share by Source</h3>
          <div className="mt-8 flex h-9 w-full overflow-hidden rounded-full bg-[#F1F1F6] dark:bg-white/6">
            {totalShare > 0
              ? stats.sources.map((s) => {
                  const p = pct(s.value, totalShare);
                  return p > 0 ? (
                    <div
                      key={s.key}
                      className="grid place-content-center text-[11px] font-bold text-white"
                      style={{ width: `${p}%`, backgroundColor: SHARE_COLORS[s.key] }}
                      title={`${TRAFFIC_SOURCE_META[s.key].label}: ${s.value}`}
                    >
                      {p >= 6 ? `${p}%` : ""}
                    </div>
                  ) : null;
                })
              : null}
          </div>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {stats.sources.map((s) => (
              <span key={s.key} className="inline-flex items-center gap-1.5 text-[12px] text-foreground/70">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: SHARE_COLORS[s.key] }} />
                {TRAFFIC_SOURCE_META[s.key].label}
              </span>
            ))}
          </div>
        </section>

        <section className={`${CARD} p-6`}>
          <CardHeader title="Top Referring Sites" description="Visitors coming from these sites." />
          {stats.referrers.length === 0 ? (
            <div className="mt-4">
              <EmptyList text="Referring sites will appear here once tracking is on." />
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {stats.referrers.map((r) => (
                <li key={r.domain} className="flex items-center gap-3 py-3 text-[12px]">
                  <span className="grid h-5 w-5 place-content-center rounded-full bg-foreground/8 text-[9px] font-bold uppercase text-foreground/70">
                    {r.domain[0]}
                  </span>
                  <span className="flex-1 truncate text-foreground/85">{r.domain}</span>
                  <span className="font-bold text-foreground tabular-nums">{r.value}</span>
                  <a
                    href={`https://${r.domain}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${r.domain}`}
                    className="text-foreground/40 transition hover:text-[#9365FF]"
                  >
                    <Icon name="external" className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
