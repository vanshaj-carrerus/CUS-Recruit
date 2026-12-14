"use client";

import { BrandLogo } from "@/components/ui/brand-logo";
import Link from "next/link";

import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { useSession } from "@/hooks/use-session";

/** Left navigation for the company dashboard: logo, main sections, Settings pinned at the bottom. */
export function DashboardSidebar() {
  const { user, tenant } = useSession();

  return (
    <aside className="sticky top-0 z-30 hidden h-dvh w-[232px] shrink-0 flex-col self-start border-r border-border/60 bg-surface px-4 pb-5 pt-6 lg:flex">
      <Link href="/dashboard" className="mb-7 flex items-center px-2" aria-label="Dashboard home">
        <BrandLogo className="h-[30px]" priority />
      </Link>

      <DashboardNav variant="sidebar" tenantSlug={tenant?.slug} permissions={user?.permissions ?? []} />
    </aside>
  );
}
