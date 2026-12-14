import type { CSSProperties, ReactNode } from "react";

/** Palette used across the home page redesign. */
export const ink = "#1c1a22";
export const violet = "#8b5cf6";

/** Pass CSS custom properties (e.g. animation delays) through `style`. */
export function cssVars(vars: Record<string, string>): CSSProperties {
  return vars as CSSProperties;
}

export function Avatar({
  initials,
  bg,
  size = 24,
  color = "#fff",
  fontSize,
  ring = true,
}: {
  initials: string;
  bg: string;
  size?: number;
  color?: string;
  fontSize?: number;
  ring?: boolean;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full font-extrabold ${ring ? "border-2 border-white" : ""}`}
      style={{ width: size, height: size, background: bg, color, fontSize: fontSize ?? Math.round(size * 0.37) }}
    >
      {initials}
    </span>
  );
}

export function AvatarStack({
  people,
  size = 22,
  overlap = 7,
}: {
  people: readonly (readonly [string, string])[];
  size?: number;
  overlap?: number;
}) {
  return (
    <div className="flex">
      {people.map(([initials, bg], i) => (
        <span key={initials} style={{ marginLeft: i ? -overlap : 0 }}>
          <Avatar initials={initials} bg={bg} size={size} />
        </span>
      ))}
    </div>
  );
}

export function Chip({
  children,
  bg = "#f3f2f5",
  color = ink,
  className = "",
}: {
  children: ReactNode;
  bg?: string;
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={`shrink-0 whitespace-nowrap rounded-full px-2 py-[3px] text-[9px] font-extrabold ${className}`}
      style={{ background: bg, color }}
    >
      {children}
    </span>
  );
}

/** Horizontal progress bar. */
export function Meter({
  value,
  color,
  track = "#f1eff5",
  height = 6,
  grow = false,
  delay,
}: {
  value: number;
  color: string;
  track?: string;
  height?: number;
  grow?: boolean;
  delay?: string;
}) {
  return (
    <span className="block w-full overflow-hidden rounded-full" style={{ height, background: track }}>
      <span
        className={`block h-full rounded-full ${grow ? "home-grow" : ""}`}
        style={{ width: `${value}%`, background: color, ...(delay ? cssVars({ "--delay": delay }) : {}) }}
      />
    </span>
  );
}

/** "Label ▬▬▬ 94%" row used in scorecards. */
export function MeterRow({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[58px] text-[9px] font-semibold text-[#55516a]">{label}</span>
      <span className="flex-1">
        <Meter value={value} color={color} />
      </span>
      <span className="w-[22px] text-right text-[9px] font-extrabold">{value}%</span>
    </div>
  );
}

/** Donut made with a conic gradient. */
export function Ring({
  value,
  color,
  track = "#f1eff5",
  size,
  inner,
  children,
  className = "",
}: {
  value: number;
  color: string;
  track?: string;
  size: number;
  inner: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full ${className}`}
      style={{ width: size, height: size, background: `conic-gradient(${color} ${value}%, ${track} 0)` }}
    >
      <span
        className="flex flex-col items-center justify-center rounded-full bg-white font-extrabold"
        style={{ width: inner, height: inner }}
      >
        {children}
      </span>
    </span>
  );
}

/** Absolutely positioned white card used in the illustrated scenes. */
export function FloatCard({
  className = "",
  style,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div className={`absolute rounded-[14px] bg-white shadow-[0_14px_34px_rgba(28,26,34,0.16)] ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Small uppercase label inside cards. */
export function CardLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`text-[9px] font-bold uppercase tracking-[0.06em] text-[#8e8a9c] ${className}`}>{children}</span>
  );
}

/** Two-line name + subtitle block. */
export function NameBlock({
  name,
  sub,
  nameClass = "text-[11px]",
  subClass = "text-[9px] text-[#8e8a9c]",
}: {
  name: ReactNode;
  sub: ReactNode;
  nameClass?: string;
  subClass?: string;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-px">
      <span className={`truncate font-extrabold ${nameClass}`}>{name}</span>
      <span className={`truncate ${subClass}`}>{sub}</span>
    </div>
  );
}

/** "• SECTION" mono eyebrow in violet. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <span className="home-mono text-[11px] tracking-[0.12em] text-[#8b5cf6]">• {children}</span>;
}

/** Mono pill tag, dark or violet. */
export function SectionTag({ children, tone = "dark" }: { children: ReactNode; tone?: "dark" | "violet" }) {
  return (
    <span
      className={`home-mono self-center rounded-full px-2.5 py-[5px] text-[10px] tracking-[0.12em] text-white ${tone === "dark" ? "bg-[#1c1a22]" : "bg-[#8b5cf6]"}`}
    >
      {children}
    </span>
  );
}

export function LiveDot({ color = "#9af7b8" }: { color?: string }) {
  return <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />;
}
