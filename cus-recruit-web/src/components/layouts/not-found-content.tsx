import Link from "next/link";

import { btnPrimary, btnSecondary } from "@/lib/ui";

export interface NotFoundContentProps {
  eyebrow: string;
  title?: string;
  description: string;
  homeHref: string;
  homeLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

export function NotFoundContent({
  eyebrow,
  title = "Page not found",
  description,
  homeHref,
  homeLabel,
  secondaryHref,
  secondaryLabel,
}: NotFoundContentProps) {
  return (
    <div className="animate-fade-up flex min-h-[50vh] flex-col items-center justify-center px-4 py-16 text-center">
      <p className="page-eyebrow">{eyebrow}</p>
      <p className="mt-6 text-8xl font-semibold tracking-tight text-foreground/[0.06]">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-foreground/55">{description}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href={homeHref} className={`${btnPrimary} px-6 py-2.5 text-white`}>
          {homeLabel}
        </Link>
        {secondaryHref && secondaryLabel ? (
          <Link href={secondaryHref} className={`${btnSecondary} px-6 py-2.5`}>
            {secondaryLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
