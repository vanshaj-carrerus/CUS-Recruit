"use client";

import {
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type BarPoint = { label: string; value: number; color?: string; hint?: string };

function ChartTooltip({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`pointer-events-none z-30 min-w-36 rounded-xl border border-border/80 bg-surface/90 px-3.5 py-2.5 shadow-[0_12px_40px_-12px_rgba(var(--primary-shadow),0.35)] backdrop-blur-md ${className}`}
      role="tooltip"
    >
      {children}
    </div>
  );
}

function TooltipTitle({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-medium uppercase tracking-wider text-foreground/45">
      {children}
    </p>
  );
}

function TooltipValue({ children }: { children: ReactNode }) {
  return (
    <p className="mt-0.5 text-sm font-semibold tabular-nums text-foreground">
      {children}
    </p>
  );
}

export function HorizontalBars({
  data,
  maxHint,
  unit = "candidates",
}: {
  data: BarPoint[];
  maxHint?: number;
  unit?: string;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const max = Math.max(maxHint ?? 0, ...data.map((d) => d.value), 1);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;

  return (
    <div className="space-y-2">
      {data.map((item) => {
        const pct = Math.round((item.value / total) * 1000) / 10;
        const widthPct = Math.max(
          (item.value / max) * 100,
          item.value > 0 ? 3 : 0,
        );
        const isActive = hovered === item.label;

        return (
          <div
            key={item.label}
            className={`group relative rounded-xl px-2.5 py-2 transition-all duration-200 ${
              isActive
                ? "bg-primary/6 ring-1 ring-primary/15"
                : "hover:bg-muted/50"
            }`}
            onMouseEnter={() => setHovered(item.label)}
            onMouseLeave={() => setHovered(null)}
          >
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span
                className={`truncate font-medium transition-colors ${
                  isActive ? "text-primary" : "text-foreground"
                }`}
              >
                {item.label}
              </span>
              <span className="shrink-0 tabular-nums text-foreground/50">
                {item.value}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: item.color,
                  boxShadow: isActive
                    ? "0 0 12px rgba(var(--primary-shadow), 0.45)"
                    : undefined,
                  transform: isActive ? "scaleY(1.15)" : undefined,
                }}
              />
            </div>

            {isActive ? (
              <div className="absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2">
                <ChartTooltip>
                  <TooltipTitle>{item.label}</TooltipTitle>
                  <TooltipValue>
                    {item.value} {unit}
                  </TooltipValue>
                  <p className="mt-1 text-xs text-foreground/50">
                    {pct}% of total
                    {item.hint ? ` · ${item.hint}` : ""}
                  </p>
                </ChartTooltip>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function Sparkline({
  values,
  labels,
  height = 120,
  valueLabel = "Applications",
}: {
  values: number[];
  labels?: string[];
  height?: number;
  valueLabel?: string;
}) {
  const gradientId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const max = Math.max(...values, 1);
  const width = 600;
  const pad = 12;

  const points = useMemo(
    () =>
      values.map((v, i) => {
        const x =
          values.length === 1
            ? width / 2
            : pad + (i / Math.max(values.length - 1, 1)) * (width - pad * 2);
        const y = height - pad - (v / max) * (height - pad * 2);
        return { x, y, v, i };
      }),
    [values, max, height],
  );

  const linePoints = points.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `${pad},${height - pad} ${linePoints} ${width - pad},${height - pad}`;

  const activePoint = active != null ? points[active] : null;
  const total = values.reduce((s, v) => s + v, 0);
  const peak = Math.max(...values, 0);

  function handleMove(clientX: number) {
    const svg = svgRef.current;
    if (!svg || points.length === 0) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * width;
    let nearest = 0;
    let best = Infinity;
    for (const p of points) {
      const d = Math.abs(p.x - x);
      if (d < best) {
        best = d;
        nearest = p.i;
      }
    }
    setActive(nearest);
  }

  return (
    <div
      className="relative"
      onMouseLeave={() => setActive(null)}
      onMouseMove={(e) => handleMove(e.clientX)}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full cursor-crosshair"
        role="img"
        aria-label={`${valueLabel} over time`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle grid lines */}
        {[0.25, 0.5, 0.75].map((t) => {
          const y = pad + t * (height - pad * 2);
          return (
            <line
              key={t}
              x1={pad}
              y1={y}
              x2={width - pad}
              y2={y}
              stroke="var(--border)"
              strokeOpacity="0.5"
              strokeDasharray="4 6"
            />
          );
        })}

        <polygon points={area} fill={`url(#${gradientId})`} />
        <polyline
          points={linePoints}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="transition-opacity duration-200"
          opacity={active != null ? 0.85 : 1}
        />

        {activePoint ? (
          <>
            <line
              x1={activePoint.x}
              y1={pad}
              x2={activePoint.x}
              y2={height - pad}
              stroke="var(--primary)"
              strokeOpacity="0.35"
              strokeWidth="1.5"
              strokeDasharray="3 4"
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="7"
              fill="var(--primary)"
              fillOpacity="0.18"
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="4"
              fill="var(--surface)"
              stroke="var(--primary)"
              strokeWidth="2.5"
            />
          </>
        ) : null}
      </svg>

      {activePoint ? (
        <div
          className="absolute top-2 z-20 -translate-x-1/2 transition-opacity duration-150"
          style={{
            left: `${(activePoint.x / width) * 100}%`,
          }}
        >
          <ChartTooltip>
            <TooltipTitle>
              {labels?.[activePoint.i] ?? `Day ${activePoint.i + 1}`}
            </TooltipTitle>
            <TooltipValue>
              {activePoint.v}{" "}
              <span className="font-medium text-foreground/55">
                {valueLabel.toLowerCase()}
              </span>
            </TooltipValue>
            <p className="mt-1 text-[11px] text-foreground/45">
              {total > 0
                ? `${Math.round((activePoint.v / total) * 1000) / 10}% of period`
                : "No activity"}
              {activePoint.v === peak && peak > 0 ? " · Peak day" : ""}
            </p>
          </ChartTooltip>
        </div>
      ) : (
        <p className="pointer-events-none absolute bottom-1 right-1 text-[10px] text-foreground/30">
          Hover for details
        </p>
      )}
    </div>
  );
}

export function StackedTimeline({
  days,
}: {
  days: Array<{
    label: string;
    stages: Array<{ key: string; value: number; color: string }>;
  }>;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(
    1,
    ...days.map((d) => d.stages.reduce((s, x) => s + x.value, 0)),
  );
  const sample = days.filter(
    (_, i) =>
      i % Math.ceil(days.length / 14) === 0 || i === days.length - 1,
  );

  const active = hovered != null ? days[hovered] : null;
  const activeTotal = active
    ? active.stages.reduce((s, x) => s + x.value, 0)
    : 0;

  return (
    <div className="relative">
      <div className="flex h-44 items-end gap-1">
        {days.map((day, dayIndex) => {
          const total = day.stages.reduce((s, x) => s + x.value, 0);
          const isActive = hovered === dayIndex;
          return (
            <div
              key={`${day.label}-${dayIndex}`}
              className="group relative flex min-w-0 flex-1 flex-col justify-end"
              onMouseEnter={() => setHovered(dayIndex)}
              onMouseLeave={() => setHovered(null)}
            >
              <div
                className={`flex w-full flex-col-reverse overflow-hidden rounded-t-md transition-all duration-200 ${
                  isActive
                    ? "ring-2 ring-primary/40 ring-offset-1 ring-offset-surface"
                    : hovered != null
                      ? "opacity-40"
                      : ""
                }`}
                style={{
                  height: `${Math.max((total / max) * 100, total > 0 ? 4 : 0)}%`,
                }}
              >
                {day.stages.map((stage) =>
                  stage.value > 0 ? (
                    <div
                      key={stage.key}
                      className="transition-opacity duration-200"
                      style={{
                        height: `${(stage.value / Math.max(total, 1)) * 100}%`,
                        backgroundColor: stage.color,
                      }}
                    />
                  ) : null,
                )}
              </div>
            </div>
          );
        })}
      </div>

      {active ? (
        <div className="pointer-events-none absolute left-1/2 top-2 z-20 -translate-x-1/2">
          <ChartTooltip className="min-w-44">
            <TooltipTitle>{active.label}</TooltipTitle>
            <TooltipValue>
              {activeTotal} application{activeTotal === 1 ? "" : "s"}
            </TooltipValue>
            <ul className="mt-2 space-y-1 border-t border-border/60 pt-2">
              {active.stages
                .filter((s) => s.value > 0)
                .map((s) => (
                  <li
                    key={s.key}
                    className="flex items-center justify-between gap-4 text-xs"
                  >
                    <span className="inline-flex items-center gap-1.5 text-foreground/65">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      {s.key.charAt(0).toUpperCase() + s.key.slice(1)}
                    </span>
                    <span className="tabular-nums font-semibold text-foreground">
                      {s.value}
                    </span>
                  </li>
                ))}
              {activeTotal === 0 ? (
                <li className="text-xs text-foreground/45">No applications</li>
              ) : null}
            </ul>
          </ChartTooltip>
        </div>
      ) : null}

      <div className="mt-2 flex justify-between text-[10px] text-foreground/40">
        {sample.map((d) => (
          <span key={d.label}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}

export function DonutChart({
  segments,
  centerLabel,
  centerValue,
}: {
  segments: Array<{ label: string; value: number; color: string }>;
  centerLabel?: string;
  centerValue?: string;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = 42;
  const c = 2 * Math.PI * r;
  let offset = 0;

  const activeSeg = segments.find((s) => s.label === hovered) ?? null;
  const displayValue = activeSeg
    ? String(activeSeg.value)
    : (centerValue ?? String(segments.reduce((s, x) => s + x.value, 0)));
  const displayLabel = activeSeg
    ? activeSeg.label
    : (centerLabel ?? "Total");
  const displayPct = activeSeg
    ? `${Math.round((activeSeg.value / total) * 1000) / 10}%`
    : null;

  return (
    <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="var(--muted)"
            strokeWidth="12"
          />
          {segments.map((seg) => {
            const len = (seg.value / total) * c;
            const isActive = hovered === seg.label;
            const dimmed = hovered != null && !isActive;
            const el = (
              <circle
                key={seg.label}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth={isActive ? 15 : 12}
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
                className="cursor-pointer transition-all duration-200"
                style={{
                  opacity: dimmed ? 0.28 : seg.value === 0 ? 0 : 1,
                  filter: isActive
                    ? "drop-shadow(0 0 4px rgba(var(--primary-shadow), 0.5))"
                    : undefined,
                }}
                onMouseEnter={() => setHovered(seg.label)}
                onMouseLeave={() => setHovered(null)}
              />
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center transition-all duration-200">
          <p className="text-xl font-semibold tabular-nums text-foreground">
            {displayValue}
          </p>
          <p className="text-[10px] font-medium uppercase tracking-wider text-foreground/45">
            {displayLabel}
          </p>
          {displayPct ? (
            <p className="mt-0.5 text-[11px] font-semibold text-primary">
              {displayPct}
            </p>
          ) : null}
        </div>
      </div>

      <ul className="w-full space-y-1 text-sm sm:w-auto">
        {segments.map((seg) => {
          const pct =
            total > 0 ? Math.round((seg.value / total) * 1000) / 10 : 0;
          const isActive = hovered === seg.label;
          return (
            <li
              key={seg.label}
              className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 transition-all duration-200 ${
                isActive
                  ? "bg-primary/8 ring-1 ring-primary/15"
                  : hovered != null
                    ? "opacity-40"
                    : "hover:bg-muted/60"
              }`}
              onMouseEnter={() => setHovered(seg.label)}
              onMouseLeave={() => setHovered(null)}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-200"
                style={{
                  backgroundColor: seg.color,
                  transform: isActive ? "scale(1.25)" : undefined,
                }}
              />
              <span
                className={`text-foreground/70 transition-colors ${
                  isActive ? "font-medium text-foreground" : ""
                }`}
              >
                {seg.label}
              </span>
              <span className="ml-auto flex items-center gap-2 tabular-nums">
                <span className="text-xs text-foreground/40">{seg.value}</span>
                <span className="min-w-10 text-right font-medium text-foreground">
                  {pct}%
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      {activeSeg ? (
        <div className="pointer-events-none absolute -top-1 left-1/2 z-20 -translate-x-1/2 sm:left-20 sm:top-0">
          <ChartTooltip>
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activeSeg.color }}
              />
              <TooltipTitle>{activeSeg.label}</TooltipTitle>
            </div>
            <TooltipValue>
              {activeSeg.value} candidate{activeSeg.value === 1 ? "" : "s"}
            </TooltipValue>
            <p className="mt-1 text-xs text-foreground/50">
              {displayPct} of pipeline
            </p>
          </ChartTooltip>
        </div>
      ) : null}
    </div>
  );
}

export function FunnelSteps({
  steps,
}: {
  steps: Array<{ label: string; count: number; pct: number }>;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const first = steps[0]?.count ?? 0;

  return (
    <div className="space-y-2">
      {steps.map((step, index) => {
        const width = Math.max(step.pct, step.count > 0 ? 12 : 0);
        const prev = index > 0 ? steps[index - 1] : null;
        const dropOff =
          prev && prev.count > 0
            ? Math.round(
                ((prev.count - step.count) / prev.count) * 1000,
              ) / 10
            : null;
        const isActive = hovered === step.label;

        return (
          <div
            key={step.label}
            className={`group relative flex items-center gap-4 rounded-xl px-1 py-1 transition-all duration-200 ${
              isActive ? "bg-primary/5" : ""
            }`}
            onMouseEnter={() => setHovered(step.label)}
            onMouseLeave={() => setHovered(null)}
          >
            <div className="w-24 shrink-0 text-sm font-medium text-foreground">
              {step.label}
            </div>
            <div className="relative min-h-10 flex-1">
              <div
                className="flex h-10 items-center justify-between rounded-xl bg-primary/90 px-4 text-sm font-semibold text-primary-foreground transition-all duration-300"
                style={{
                  width: `${width}%`,
                  opacity: isActive ? 1 : 1 - index * 0.08,
                  boxShadow: isActive
                    ? "0 8px 24px -8px rgba(var(--primary-shadow), 0.55)"
                    : undefined,
                  transform: isActive ? "scaleY(1.06)" : undefined,
                }}
              >
                <span>{step.count}</span>
                <span className="text-primary-foreground/80">{step.pct}%</span>
              </div>
            </div>

            {isActive ? (
              <div className="absolute bottom-full left-28 z-20 mb-2">
                <ChartTooltip className="min-w-40">
                  <TooltipTitle>{step.label}</TooltipTitle>
                  <TooltipValue>
                    {step.count} remaining · {step.pct}% of total
                  </TooltipValue>
                  <p className="mt-1 text-xs text-foreground/50">
                    {index === 0
                      ? `${first} entered the funnel`
                      : dropOff != null
                        ? `${dropOff}% drop-off from ${prev?.label}`
                        : "No prior stage"}
                  </p>
                </ChartTooltip>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export const STAGE_CHART_COLORS: Record<string, string> = {
  applied: "#38bdf8",
  screening: "#fb923c",
  interview: "#a78bfa",
  offered: "#fbbf24",
  hired: "#34d399",
};
