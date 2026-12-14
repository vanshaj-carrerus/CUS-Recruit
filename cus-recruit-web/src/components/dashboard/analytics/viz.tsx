"use client";

import { useId, useMemo, useState } from "react";

/* ------------------------------------------------------------------ */
/* Shared helpers                                                     */
/* ------------------------------------------------------------------ */

/** Rounds a max value up to a readable axis top with 5 even steps. */
export function niceAxis(max: number, steps = 5) {
  const raw = Math.max(max, 1) / steps;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = Math.max(1, nice * mag);
  return { top: step * steps, ticks: Array.from({ length: steps + 1 }, (_, i) => step * i) };
}

function formatTick(v: number) {
  if (v >= 1000) return `${Math.round((v / 1000) * 10) / 10}K`;
  return String(v);
}

/** Evenly spaced indices (always includes first and last). */
export function sampleIndices(length: number, count: number) {
  if (length <= count) return Array.from({ length }, (_, i) => i);
  return Array.from({ length: count }, (_, i) =>
    Math.round((i * (length - 1)) / (count - 1)),
  );
}

function Tooltip({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-none rounded-xl border border-border bg-surface px-3 py-2 text-[11px] shadow-[0_12px_30px_-10px_rgba(15,23,42,0.28)]">
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Smooth area line                                                   */
/* ------------------------------------------------------------------ */

const W = 1000;
const H = 300;

function smoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;
  const clamp = (y: number) => Math.min(H, Math.max(0, y));
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = clamp(p1.y + (p2.y - p0.y) / 6);
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = clamp(p2.y - (p3.y - p1.y) / 6);
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
  }
  return d;
}

export function AreaTrend({
  values,
  labels,
  unit,
}: {
  values: number[];
  labels: string[];
  unit: string;
}) {
  const gradientId = useId();
  const [active, setActive] = useState<number | null>(null);
  const { top, ticks } = niceAxis(Math.max(...values, 0));

  const points = useMemo(
    () =>
      values.map((v, i) => ({
        x: values.length === 1 ? W / 2 : (i / (values.length - 1)) * W,
        y: H - (v / top) * H,
      })),
    [values, top],
  );
  const line = smoothPath(points);
  const area = points.length ? `${line} L${W},${H} L0,${H} Z` : "";
  const marks = sampleIndices(values.length, 8);

  return (
    <div className="flex gap-3">
      <div className="flex h-[210px] flex-col-reverse justify-between pb-0 text-[10px] text-foreground/40 tabular-nums">
        {ticks.map((t) => (
          <span key={t} className="-my-1.5 leading-3">
            {formatTick(t)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div
          className="relative h-[210px]"
          onMouseLeave={() => setActive(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const f = (e.clientX - rect.left) / rect.width;
            setActive(Math.min(values.length - 1, Math.max(0, Math.round(f * (values.length - 1)))));
          }}
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
            aria-label={`${unit} over time`}
            role="img"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9365FF" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#9365FF" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {ticks.map((t) => (
              <line
                key={t}
                x1={0}
                x2={W}
                y1={H - (t / top) * H}
                y2={H - (t / top) * H}
                stroke="currentColor"
                className="text-foreground/8"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path d={area} fill={`url(#${gradientId})`} />
            <path
              d={line}
              fill="none"
              stroke="#6D4AE8"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
            />
            {active != null ? (
              <line
                x1={points[active].x}
                x2={points[active].x}
                y1={0}
                y2={H}
                stroke="#9365FF"
                strokeOpacity={0.35}
                strokeDasharray="4 4"
                vectorEffect="non-scaling-stroke"
              />
            ) : null}
          </svg>

          {marks.map((i) => (
            <span
              key={i}
              className="pointer-events-none absolute h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-surface bg-[#6D4AE8]"
              style={{ left: `${(points[i].x / W) * 100}%`, top: `${(points[i].y / H) * 100}%` }}
            />
          ))}

          {active != null ? (
            <>
              <span
                className="pointer-events-none absolute h-[10px] w-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-[#6D4AE8] shadow-[0_0_0_4px_rgba(147,101,255,0.2)]"
                style={{
                  left: `${(points[active].x / W) * 100}%`,
                  top: `${(points[active].y / H) * 100}%`,
                }}
              />
              <div
                className="absolute top-0 z-10 -translate-x-1/2"
                style={{ left: `${Math.min(88, Math.max(12, (points[active].x / W) * 100))}%` }}
              >
                <Tooltip>
                  <p className="font-semibold uppercase tracking-wide text-foreground/45">
                    {labels[active]}
                  </p>
                  <p className="mt-0.5 text-[13px] font-bold text-foreground">
                    {values[active]} <span className="font-medium text-foreground/55">{unit}</span>
                  </p>
                </Tooltip>
              </div>
            </>
          ) : null}
        </div>
        <div className="relative mt-3 h-4 text-[10px] text-foreground/40">
          {marks.map((i) => (
            <span
              key={i}
              className="absolute -translate-x-1/2 whitespace-nowrap"
              style={{ left: `${(points[i].x / W) * 100}%` }}
            >
              {labels[i]}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Donut with side legend                                             */
/* ------------------------------------------------------------------ */

export function DonutWithLegend({
  segments,
  centerValue,
  centerLabel,
  showCounts = false,
}: {
  segments: { label: string; value: number; color: string }[];
  centerValue: string;
  centerLabel: string;
  showCounts?: boolean;
}) {
  const [active, setActive] = useState<number | null>(null);
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = 70;
  const c = 2 * Math.PI * r;
  const gap = total > 0 && segments.filter((s) => s.value > 0).length > 1 ? 6 : 0;

  const lengths = segments.map((s) => (total > 0 ? (s.value / total) * c : 0));
  const arcs = segments.map((s, i) => ({
    ...s,
    i,
    len: Math.max(0, lengths[i] - gap),
    offset: lengths.slice(0, i).reduce((a, b) => a + b, 0),
  }));

  return (
    <div className="flex flex-col items-center gap-8 sm:flex-row sm:justify-center">
      <div className="relative h-[180px] w-[180px] shrink-0">
        <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
          <circle cx="90" cy="90" r={r} fill="none" strokeWidth="16" stroke="currentColor" className="text-foreground/6" />
          {arcs.map((a) =>
            a.len > 0 ? (
              <circle
                key={a.label}
                cx="90"
                cy="90"
                r={r}
                fill="none"
                stroke={a.color}
                strokeWidth={active === a.i ? 20 : 16}
                strokeDasharray={`${a.len} ${c - a.len}`}
                strokeDashoffset={-a.offset}
                strokeLinecap="round"
                className="cursor-pointer transition-[stroke-width] duration-200"
                onMouseEnter={() => setActive(a.i)}
                onMouseLeave={() => setActive(null)}
              />
            ) : null,
          )}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-[24px] font-bold tracking-tight text-foreground tabular-nums">
            {active != null ? segments[active].value : centerValue}
          </p>
          <p className="text-[11px] text-foreground/45">
            {active != null ? segments[active].label : centerLabel}
          </p>
        </div>
      </div>

      <ul className="w-full max-w-[220px] space-y-3">
        {segments.map((s, i) => (
          <li
            key={s.label}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            className={`flex items-center justify-between gap-4 text-[12px] transition ${
              active != null && active !== i ? "opacity-50" : ""
            }`}
          >
            <span className="flex items-center gap-2.5 text-foreground/70">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
            {showCounts ? (
              <span className="text-foreground/45 tabular-nums">
                <span className="font-bold text-foreground">{s.value}</span>{" "}
                ({total > 0 ? Math.round((s.value / total) * 1000) / 10 : 0}%)
              </span>
            ) : (
              <span className="font-bold text-foreground tabular-nums">
                {total > 0 ? Math.round((s.value / total) * 100) : 0}%
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Horizontal labelled bars                                           */
/* ------------------------------------------------------------------ */

export function LabelledBars({
  rows,
  unit,
}: {
  rows: { label: string; value: number }[];
  unit: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...rows.map((r) => r.value), 1);
  const total = rows.reduce((s, r) => s + r.value, 0);

  return (
    <ul className="space-y-[18px]">
      {rows.map((row, i) => (
        <li
          key={row.label}
          className="relative cursor-default"
          onMouseEnter={() => setActive(i)}
          onMouseLeave={() => setActive(null)}
        >
          <div className="mb-1.5 flex items-center justify-between text-[12px]">
            <span
              className={
                active === i || (active == null && row.value > 0 && row.value === max)
                  ? "font-semibold text-foreground"
                  : "text-foreground/65"
              }
            >
              {row.label}
            </span>
            <span className="text-[11px] text-foreground/45 tabular-nums">{row.value}</span>
          </div>
          <div className="h-[6px] w-full rounded-full bg-[#ECECF2] dark:bg-white/8">
            <div
              className="h-full rounded-full bg-linear-to-r from-[#9365FF] to-[#B08CFF] transition-[width] duration-500"
              style={{ width: `${(row.value / max) * 100}%` }}
            />
          </div>
          {active === i ? (
            <div className="absolute -top-2 left-[90px] z-10">
              <Tooltip>
                <p className="text-[9px] font-semibold uppercase tracking-wider text-foreground/45">
                  {row.label}
                </p>
                <p className="mt-0.5 font-bold text-foreground">
                  {row.value} {unit}
                </p>
                <p className="text-foreground/45">
                  {total > 0 ? Math.round((row.value / total) * 100) : 0}% of total
                </p>
              </Tooltip>
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Stacked columns                                                    */
/* ------------------------------------------------------------------ */

export function StackedColumns({
  buckets,
  series,
}: {
  buckets: { label: string; values: Record<string, number> }[];
  series: { key: string; label: string; color: string }[];
}) {
  const [active, setActive] = useState<number | null>(null);
  const totals = buckets.map((b) => series.reduce((s, x) => s + (b.values[x.key] ?? 0), 0));
  const { top, ticks } = niceAxis(Math.max(...totals, 0));
  const labelEvery = Math.max(1, Math.ceil(buckets.length / 8));

  return (
    <div className="flex gap-3">
      <div className="flex h-[260px] flex-col-reverse justify-between text-[10px] text-foreground/40 tabular-nums">
        {ticks.map((t) => (
          <span key={t} className="-my-1.5 leading-3">
            {formatTick(t)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-[260px] border-b border-l border-foreground/10">
          {ticks.slice(1).map((t) => (
            <div
              key={t}
              className="absolute inset-x-0 border-t border-dashed border-foreground/8"
              style={{ bottom: `${(t / top) * 100}%` }}
            />
          ))}
          <div className="absolute inset-0 flex items-end">
            {buckets.map((b, i) => (
              <div
                key={b.label + i}
                className="relative flex h-full flex-1 items-end justify-center"
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              >
                {active === i ? (
                  <div className="absolute inset-y-0 inset-x-[10%] rounded-md bg-[#9365FF]/6" />
                ) : null}
                <div
                  className="relative flex w-[min(26px,60%)] flex-col-reverse gap-[2px] overflow-hidden rounded-t-[4px]"
                  style={{ height: `${(totals[i] / top) * 100}%` }}
                >
                  {series.map((s) => {
                    const v = b.values[s.key] ?? 0;
                    return v > 0 ? (
                      <div
                        key={s.key}
                        style={{ flexGrow: v, backgroundColor: s.color }}
                        className="min-h-[3px]"
                      />
                    ) : null;
                  })}
                </div>
                {active === i ? (
                  <div
                    className={`absolute bottom-[calc(100%-40px)] z-10 ${
                      i > buckets.length / 2 ? "right-[70%]" : "left-[70%]"
                    }`}
                  >
                    <Tooltip>
                      <p className="mb-1 font-semibold text-foreground">{b.label}</p>
                      {series.map((s) => (
                        <p key={s.key} className="flex items-center justify-between gap-5 text-foreground/60">
                          <span className="flex items-center gap-1.5 whitespace-nowrap">
                            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.color }} />
                            {s.label}
                          </span>
                          <span className="font-semibold text-foreground tabular-nums">
                            {b.values[s.key] ?? 0}
                          </span>
                        </p>
                      ))}
                      <p className="mt-1 flex justify-between border-t border-border pt-1 font-semibold text-foreground">
                        <span>Total</span>
                        <span className="tabular-nums">{totals[i]}</span>
                      </p>
                    </Tooltip>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-3 flex text-[10px] font-medium text-foreground/55">
          {buckets.map((b, i) => (
            <span key={b.label + i} className="flex-1 text-center whitespace-nowrap">
              {i % labelEvery === 0 ? b.label : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Single-series gradient columns                                     */
/* ------------------------------------------------------------------ */

export function GradientColumns({
  bars,
  unit,
}: {
  bars: { label: string; value: number }[];
  unit: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const { top, ticks } = niceAxis(Math.max(...bars.map((b) => b.value), 0));
  const peak = bars.reduce((best, b, i) => (b.value > (bars[best]?.value ?? -1) ? i : best), 0);
  const highlighted = active ?? (bars[peak]?.value ? peak : null);
  const labelEvery = Math.max(1, Math.ceil(bars.length / 11));

  return (
    <div className="flex gap-3">
      <div className="flex h-[200px] flex-col-reverse justify-between text-[10px] text-foreground/40 tabular-nums">
        {ticks.map((t) => (
          <span key={t} className="-my-1.5 leading-3">
            {formatTick(t)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-[200px]">
          {ticks.map((t) => (
            <div
              key={t}
              className="absolute inset-x-0 border-t border-foreground/8"
              style={{ bottom: `${(t / top) * 100}%` }}
            />
          ))}
          <div className="absolute inset-0 flex items-end">
            {bars.map((b, i) => (
              <div
                key={b.label + i}
                className="relative flex h-full flex-1 items-end justify-center"
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              >
                <div
                  className={`w-[min(22px,62%)] rounded-t-[5px] bg-linear-to-b transition-colors ${
                    highlighted === i
                      ? "from-[#7C3AED] to-[#9F67FF]"
                      : "from-[#B38BFF] to-[#EDE4FF] dark:to-[#9365FF]/20"
                  }`}
                  style={{ height: `${Math.max((b.value / top) * 100, b.value > 0 ? 2 : 0)}%` }}
                />
                {highlighted === i && b.value > 0 ? (
                  <div
                    className="absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+8px)] left-1/2"
                    style={{ bottom: `${(b.value / top) * 100}%` }}
                  >
                    <div className="pointer-events-none whitespace-nowrap rounded-lg border border-border bg-surface px-2.5 py-1.5 text-center text-[10px] shadow-[0_10px_24px_-10px_rgba(15,23,42,0.3)]">
                      <p className="text-foreground/45">{b.label}</p>
                      <p className="font-bold text-foreground">
                        {b.value} {unit}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-2.5 flex text-[10px] text-foreground/55">
          {bars.map((b, i) => (
            <span
              key={b.label + i}
              className={`flex-1 text-center leading-tight ${highlighted === i ? "font-bold text-foreground" : ""}`}
            >
              {i % labelEvery === 0 || highlighted === i ? b.label : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
