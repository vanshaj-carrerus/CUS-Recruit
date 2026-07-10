import Link from "next/link";

interface LogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  subtitle?: string;
  className?: string;
}

const sizes = {
  sm: { mark: "h-7 w-7 text-xs", title: "text-sm", subtitle: "text-[10px]" },
  md: { mark: "h-9 w-9 text-sm", title: "text-sm", subtitle: "text-[10px]" },
  lg: { mark: "h-11 w-11 text-base", title: "text-base", subtitle: "text-xs" },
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
    <div className={`flex items-center gap-2.5 ${className}`}>
      <span className={`brand-mark ${s.mark}`}>C</span>
      {showText && (
        <div className="hidden sm:block">
          <p className={`${s.title} font-semibold leading-tight tracking-tight text-foreground`}>
            CUS Recruit
          </p>
          {subtitle && (
            <p className={`${s.subtitle} font-medium text-foreground/45`}>{subtitle}</p>
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="shrink-0">
        {content}
      </Link>
    );
  }

  return content;
}
