import Link from "next/link";
import type { ReactNode } from "react";

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`ai-label text-primary/80 ${className}`}>
      <span className="mr-2 inline-block h-1 w-1 translate-y-[-2px] rounded-full bg-primary align-middle" />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  align = "center",
  className = "",
}: {
  eyebrow?: string;
  title: string;
  highlight?: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
}) {
  const centered = align === "center";

  return (
    <div className={`${centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} ${className}`}>
      {eyebrow ? <Eyebrow className={centered ? "justify-center" : ""}>{eyebrow}</Eyebrow> : null}
      <h2
        className={`ai-display mt-4 text-[clamp(1.75rem,3.6vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.03em] text-foreground`}
      >
        {title}
        {highlight ? (
          <>
            {" "}
            <span className="ai-text-gradient">{highlight}</span>
          </>
        ) : null}
      </h2>
      {description ? (
        <p
          className={`mt-4 text-[15px] leading-relaxed text-foreground/55 md:text-base ${centered ? "mx-auto max-w-xl" : ""}`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function Shell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1900px] px-5 md:px-8 ${className}`}>{children}</div>;
}

const baseButton =
  "group relative inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-[15px] font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function PrimaryButton({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`${baseButton} bg-primary text-primary-foreground shadow-[0_10px_36px_-12px_rgba(124,58,237,0.45)] hover:-translate-y-0.5 hover:bg-accent hover:shadow-[0_18px_48px_-14px_rgba(124,58,237,0.55)] ${className}`}
    >
      <span>{children}</span>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden
        className="transition-transform duration-300 group-hover:translate-x-1"
      >
        <path
          d="M3 8h9m0 0L8.5 4.5M12 8l-3.5 3.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Link>
  );
}

export function GhostButton({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`${baseButton} border border-border bg-surface/60 text-foreground/85 backdrop-blur hover:-translate-y-0.5 hover:border-primary/45 hover:bg-muted/70 hover:text-foreground ${className}`}
    >
      {children}
    </Link>
  );
}

export function SoonBadge({ children = "Coming soon" }: { children?: ReactNode }) {
  return (
    <span className="ai-mono inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-primary">
      <span className="relative flex h-1.5 w-1.5">
        <span className="ai-pulse-ring absolute inline-flex h-full w-full rounded-full bg-primary" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
      </span>
      {children}
    </span>
  );
}
