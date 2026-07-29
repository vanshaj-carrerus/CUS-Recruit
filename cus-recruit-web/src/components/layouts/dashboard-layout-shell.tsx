"use client";

import type { CSSProperties, ReactNode } from "react";
import { useMemo } from "react";

import { ContextualSidebar } from "@/components/dashboard/contextual-sidebar";
import { DashboardAuthGuard } from "@/components/dashboard/dashboard-auth-guard";
import { TenantAdminHeader } from "@/components/dashboard/tenant-admin-header";
import { useTheme } from "@/components/theme/theme-provider";
import { useSession } from "@/hooks/use-session";
import { buildTenantThemeVariables } from "@/lib/tenant-theme";

interface DashboardLayoutShellProps {
  children: ReactNode;
}

export function DashboardLayoutShell({ children }: DashboardLayoutShellProps) {
  const { user, tenant } = useSession();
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
      className="theme-tenant-admin relative flex min-h-screen bg-background text-foreground"
      style={themeStyle}
    >
      <ContextualSidebar permissions={user?.permissions ?? []} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TenantAdminHeader />
        <div className="relative flex flex-1 flex-col">
          <section className="w-full flex-1 px-4 py-5 sm:px-6 lg:px-7">
            <DashboardAuthGuard>{children}</DashboardAuthGuard>
          </section>
        </div>
      </div>
    </div>
  );
}
