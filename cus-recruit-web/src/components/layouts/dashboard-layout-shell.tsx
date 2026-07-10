"use client";

import type { ReactNode } from "react";
import Link from "next/link";

import { DashboardAuthGuard } from "@/components/dashboard/dashboard-auth-guard";
import { TenantAdminHeader } from "@/components/dashboard/tenant-admin-header";
import { TenantAdminBackground } from "@/components/layouts/role-backgrounds";

interface DashboardLayoutShellProps {
  children: ReactNode;
}

function DashboardFooter() {
  return (
    <footer className="mt-auto border-t border-border/50 px-6 py-8 text-center text-xs text-foreground/40">
      <Link href="/privacy" className="font-medium text-primary/80 transition hover:text-primary hover:underline">
        Privacy Policy
      </Link>
    </footer>
  );
}

export function DashboardLayoutShell({ children }: DashboardLayoutShellProps) {
  return (
    <div className="theme-tenant-admin relative flex min-h-screen flex-col bg-background text-foreground">
      <TenantAdminBackground />
      <TenantAdminHeader />
      <div className="relative flex flex-1 flex-col">
        <section className="mx-auto w-full max-w-[1400px] flex-1 px-5 py-8 sm:px-6">
          <DashboardAuthGuard>{children}</DashboardAuthGuard>
        </section>
        <DashboardFooter />
      </div>
    </div>
  );
}
