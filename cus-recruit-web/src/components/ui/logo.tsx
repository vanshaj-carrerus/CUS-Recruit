import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";

interface LogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  subtitle?: string;
  className?: string;
}

const sizes = {
  sm: { full: "h-7", mark: "h-8", subtitle: "text-[10px]" },
  md: { full: "h-8", mark: "h-10", subtitle: "text-[10px]" },
  lg: { full: "h-10", mark: "h-12", subtitle: "text-xs" },
};

export function Logo({
  href = "/",
  size = "sm",
  showText = true,
  subtitle,
  className = "",
}: LogoProps) {
  const s = sizes[size];

  const content = (
    <div className={`flex items-center gap-3 ${className}`}>
      {showText ? (
        <BrandLogo className={s.full} priority />
      ) : (
        <BrandLogo markOnly className={s.mark} priority />
      )}
      {showText && subtitle ? (
        <span
          className={`hidden border-l border-border pl-3 font-medium text-foreground/50 sm:block ${s.subtitle}`}
        >
          {subtitle}
        </span>
      ) : null}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="shrink-0" aria-label="CUS Recruit home">
        {content}
      </Link>
    );
  }

  return content;
}
