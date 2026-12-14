"use client";

import type { CSSProperties, ReactNode } from "react";
import { useMemo } from "react";

import { DashboardAuthGuard } from "@/components/dashboard/dashboard-auth-guard";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { jakarta } from "@/components/home/landing/product-ui";
import { TenantAdminHeader } from "@/components/dashboard/tenant-admin-header";
import { useTheme } from "@/components/theme/theme-provider";
import { useSession } from "@/hooks/use-session";
import { buildTenantThemeVariables } from "@/lib/tenant-theme";

interface DashboardLayoutShellProps {
  children: ReactNode;
}

export function DashboardLayoutShell({ children }: DashboardLayoutShellProps) {
  const { tenant } = useSession();
  const { resolvedTheme } = useTheme();

  const themeStyle = useMemo(() => {
    const variables = buildTenantThemeVariables(
      tenant?.themeColor,
      resolvedTheme === "dark",
    );

    return variables as CSSProperties | undefined;
  }, [tenant?.themeColor, resolvedTheme]);

  return (
    <div
      className={`theme-tenant-admin ${jakarta.variable} relative flex min-h-screen bg-background font-[family-name:var(--font-jakarta)] text-foreground`}
      style={themeStyle}
    >
      <DashboardSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TenantAdminHeader />
        <div className="relative flex flex-1 flex-col">
          <section className="w-full flex-1 px-4 py-5 sm:px-6 lg:px-7 lg:py-6">
            <DashboardAuthGuard>{children}</DashboardAuthGuard>
          </section>
        </div>
      </div>
    </div>
  );
}
