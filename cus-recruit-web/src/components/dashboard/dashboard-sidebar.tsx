"use client";

import Image from "next/image";
import Link from "next/link";

import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { useSession } from "@/hooks/use-session";

/** Left navigation for the company dashboard: logo, main sections, Settings pinned at the bottom. */
export function DashboardSidebar() {
  const { user, tenant } = useSession();

  return (
    <aside className="sticky top-0 z-30 hidden h-dvh w-[232px] shrink-0 flex-col self-start border-r border-border/60 bg-surface px-4 pb-5 pt-6 lg:flex">
      <Link href="/dashboard" className="mb-7 flex items-center px-2" aria-label="Dashboard home">
        {tenant?.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={tenant.logoUrl}
            alt={`${tenant.name ?? "Company"} logo`}
            className="h-8 w-auto max-w-[160px] object-contain"
          />
        ) : (
          <Image src="/cusLogo.png" alt="CUS Recruit" width={512} height={79} priority className="h-[26px] w-auto dark:[filter:invert(1)_hue-rotate(180deg)]" />
        )}
      </Link>

      <DashboardNav variant="sidebar" tenantSlug={tenant?.slug} permissions={user?.permissions ?? []} />
    </aside>
  );
}
