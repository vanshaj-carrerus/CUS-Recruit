import type { ReactNode } from "react";

import { Logo } from "@/components/ui/logo";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
  homeHref?: string;
}

export function AuthShell({
  title,
  description,
  children,
  homeHref = "/",
}: AuthShellProps) {
  return (
    <main className="noise-texture relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="gradient-mesh pointer-events-none absolute inset-0" />

      <div className="animate-fade-up relative w-full max-w-[420px]">
        <div className="mb-8 text-center">
          <div className="flex justify-center">
            <Logo href={homeHref} size="lg" showText={false} />
          </div>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-foreground/55">{description}</p>
        </div>

        <div className="surface-elevated animate-scale-in rounded-2xl p-6 sm:p-7">
          {children}
        </div>

        <p className="mt-8 text-center text-xs text-foreground/40">
          Secure hiring infrastructure for modern teams
        </p>
      </div>
    </main>
  );
}
