"use client";

import { useMemo, type CSSProperties, type ReactNode } from "react";

import { useTheme } from "@/components/theme/theme-provider";
import { buildTenantThemeVariables } from "@/lib/tenant-theme";

interface InterviewThemeShellProps {
  themeColor: string | null;
  children: ReactNode;
}

export function InterviewThemeShell({ themeColor, children }: InterviewThemeShellProps) {
  const { resolvedTheme } = useTheme();

  const themeStyle = useMemo(() => {
    const variables = buildTenantThemeVariables(themeColor, resolvedTheme === "dark");
    return variables as CSSProperties | undefined;
  }, [themeColor, resolvedTheme]);

  return (
    <div
      className="theme-tenant-admin interview-atmosphere relative min-h-screen overflow-hidden text-foreground"
      style={themeStyle}
    >
      {children}
    </div>
  );
}
