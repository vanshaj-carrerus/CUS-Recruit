"use client";

type BarPoint = { label: string; value: number; color?: string };

export function HorizontalBars({
  data,
  maxHint,
}: {
  data: BarPoint[];
  maxHint?: number;
}) {
  const max = Math.max(maxHint ?? 0, ...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.label}>
          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
            <span className="truncate font-medium text-foreground">{item.label}</span>
            <span className="shrink-0 tabular-nums text-foreground/50">{item.value}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{
                width: `${Math.max((item.value / max) * 100, item.value > 0 ? 3 : 0)}%`,
                backgroundColor: item.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Sparkline({
  values,
  height = 120,
}: {
  values: number[];
  height?: number;
}) {
  const max = Math.max(...values, 1);
  const width = 600;
  const pad = 8;
  const points = values.map((v, i) => {
    const x =
      values.length === 1
        ? width / 2
        : pad + (i / (values.length - 1)) * (width - pad * 2);
    const y = height - pad - (v / max) * (height - pad * 2);
    return `${x},${y}`;
  });
  const area = `${pad},${height - pad} ${points.join(" ")} ${width - pad},${height - pad}`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img">
      <defs>
        <linearGradient id="analyticsSparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#analyticsSparkFill)" />
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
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
  const max = Math.max(
    1,
    ...days.map((d) => d.stages.reduce((s, x) => s + x.value, 0)),
  );
  const sample = days.filter((_, i) => i % Math.ceil(days.length / 14) === 0 || i === days.length - 1);

  return (
    <div>
      <div className="flex h-44 items-end gap-1">
        {days.map((day, dayIndex) => {
          const total = day.stages.reduce((s, x) => s + x.value, 0);
          return (
            <div
              key={`${day.label}-${dayIndex}`}
              className="group relative flex min-w-0 flex-1 flex-col justify-end"
              title={`${day.label}: ${total}`}
            >
              <div
                className="flex w-full flex-col-reverse overflow-hidden rounded-t-md"
                style={{ height: `${Math.max((total / max) * 100, total > 0 ? 4 : 0)}%` }}
              >
                {day.stages.map((stage) =>
                  stage.value > 0 ? (
                    <div
                      key={stage.key}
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
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = 42;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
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
            const el = (
              <circle
                key={seg.label}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="12"
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
              />
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          {centerValue ? (
            <p className="text-xl font-semibold text-foreground">{centerValue}</p>
          ) : null}
          {centerLabel ? (
            <p className="text-[10px] font-medium uppercase tracking-wider text-foreground/45">
              {centerLabel}
            </p>
          ) : null}
        </div>
      </div>
      <ul className="space-y-2 text-sm">
        {segments.map((seg) => (
          <li key={seg.label} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: seg.color }}
            />
            <span className="text-foreground/70">{seg.label}</span>
            <span className="ml-auto tabular-nums font-medium text-foreground">
              {total > 0 ? Math.round((seg.value / total) * 1000) / 10 : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FunnelSteps({
  steps,
}: {
  steps: Array<{ label: string; count: number; pct: number }>;
}) {
  return (
    <div className="space-y-3">
      {steps.map((step, index) => {
        const width = Math.max(step.pct, step.count > 0 ? 12 : 0);
        return (
          <div key={step.label} className="flex items-center gap-4">
            <div className="w-24 shrink-0 text-sm font-medium text-foreground">
              {step.label}
            </div>
            <div className="relative min-h-10 flex-1">
              <div
                className="flex h-10 items-center justify-between rounded-xl bg-primary/90 px-4 text-sm font-semibold text-primary-foreground transition-all"
                style={{
                  width: `${width}%`,
                  opacity: 1 - index * 0.08,
                }}
              >
                <span>{step.count}</span>
                <span className="text-primary-foreground/80">{step.pct}%</span>
              </div>
            </div>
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
