"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { DashboardSearchBar } from "@/components/dashboard/dashboard-search-bar";
import { useSession } from "@/hooks/use-session";
import type { UserRole } from "@/models/user";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function roleLabel(role?: UserRole) {
  if (role === "tenant_admin") return "Admin";
  if (role === "employee") return "TEAM MEMBER";
  if (role === "platform_admin") return "PLATFORM ADMIN";
  return "MEMBER";
}

export function TenantAdminHeader() {
  const router = useRouter();
  const { user, tenant } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="glass-header sticky backdrop-blur-md top-0 z-40">
      <div className="relative flex h-16 items-center gap-4 px-4 sm:px-6 lg:px-7">
        <div className="flex min-w-0 flex-1 items-center gap-3 lg:max-w-[380px]">
          <Link href="/dashboard" className="flex shrink-0 items-center gap-2 lg:hidden">
            {tenant?.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tenant.logoUrl}
                alt=""
                className="h-7 w-7 rounded-md object-contain"
              />
            ) : null}
            <p className="text-sm font-semibold tracking-tight text-foreground">
              {tenant?.name ?? "Cus Recruit"}
            </p>
          </Link>

          <DashboardSearchBar />
        </div>

        <div className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 lg:block">
          <div className="pointer-events-auto">
            <DashboardNav
              variant="desktop"
              tenantSlug={tenant?.slug}
              permissions={user?.permissions ?? []}
            />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-end gap-3">
          <button
            type="button"
            aria-label="Notifications"
            className="relative grid h-9 w-9 place-content-center rounded-full text-foreground/45 transition hover:bg-muted hover:text-foreground"
          >
            <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition hover:bg-muted sm:pr-3"
            >
              <span className="grid h-9 w-9 place-content-center overflow-hidden rounded-full bg-primary/25 text-[11px] font-bold text-primary ring-2 ring-primary/30">
                {user ? getInitials(user.name) : "—"}
              </span>
              <span className="hidden min-w-0 text-left sm:block">
                <span className="block truncate text-sm font-semibold text-foreground">
                  {user?.name ?? tenant?.name ?? "Account"}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/40">
                  {roleLabel(user?.role)}
                </span>
              </span>
            </button>

            {menuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close menu"
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-surface shadow-[0_20px_50px_-20px_rgba(var(--shadow-color),0.35)]">
                  <div className="border-b border-border px-4 py-3">
                    <p className="truncate text-sm font-semibold text-foreground">{user?.name}</p>
                    <p className="truncate text-xs text-foreground/45">{user?.email}</p>
                  </div>
                  <Link
                    href="/dashboard/settings"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-foreground/70 transition hover:bg-muted"
                  >
                    Settings
                  </Link>
                  {tenant && (
                    <Link
                      href={`/careers/${tenant.slug}`}
                      target="_blank"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 text-sm text-foreground/70 transition hover:bg-muted"
                    >
                      View career page
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    disabled={signingOut}
                    className="w-full px-4 py-2.5 text-left text-sm text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
                  >
                    {signingOut ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <DashboardNav
        variant="mobile"
        tenantSlug={tenant?.slug}
        permissions={user?.permissions ?? []}
      />
    </header>
  );
}
