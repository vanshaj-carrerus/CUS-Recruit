"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { DashboardSearchBar } from "@/components/dashboard/dashboard-search-bar";
import { useSession } from "@/hooks/use-session";
import type { UserRole } from "@/models/user";

/** Fired on the dashboard home to open the "Add meeting" modal (see CompanyDashboard). */
export const OPEN_MEETING_EVENT = "cus:open-meeting";
/** Set before navigating to /dashboard so the home page opens the modal once it mounts. */
export const OPEN_MEETING_FLAG = "cus:open-meeting";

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
  if (role === "employee") return "Team member";
  if (role === "platform_admin") return "Platform admin";
  return "Member";
}

const ACTION =
  "inline-flex h-9 shrink-0 items-center rounded-full px-4 text-xs font-semibold transition-all duration-150 active:scale-95";

export function TenantAdminHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, tenant, hasPermission } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const canManageApps = hasPermission("applications.manage");
  const canManageJobs = hasPermission("jobs.manage");

  const handleSignOut = async () => {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const openMeeting = () => {
    if (pathname === "/dashboard") {
      window.dispatchEvent(new Event(OPEN_MEETING_EVENT));
      return;
    }
    try {
      window.sessionStorage.setItem(OPEN_MEETING_FLAG, "1");
    } catch {
      // storage unavailable — the dashboard just won't auto-open the modal
    }
    router.push("/dashboard");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-surface/90 backdrop-blur-md">
      <div className="flex h-[68px] items-center gap-3 px-4 sm:px-6 lg:px-7">
        <Link href="/dashboard" className="flex shrink-0 items-center gap-2 lg:hidden">
          {tenant?.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={tenant.logoUrl} alt="" className="h-7 w-7 rounded-md object-contain" />
          ) : null}
          <p className="text-sm font-semibold tracking-tight text-foreground">
            {tenant?.name ?? "Cus Recruit"}
          </p>
        </Link>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <div className="hidden items-center gap-2 xl:flex">
            {canManageApps && (
              <Link
                href="/dashboard/applications"
                className={`${ACTION} bg-[#9365FF] text-white hover:bg-[#7f4dff] hover:shadow-[0_6px_14px_-4px_rgba(147,101,255,0.45)]`}
              >
                Review pipeline
              </Link>
            )}
            {canManageApps && (
              <button
                type="button"
                onClick={openMeeting}
                className={`${ACTION} cursor-pointer bg-secondary text-foreground/80 hover:bg-muted`}
              >
                Add meeting
              </button>
            )}
            {canManageJobs && (
              <Link
                href="/dashboard/jobs/new"
                className={`${ACTION} bg-foreground text-background hover:bg-primary hover:text-primary-foreground`}
              >
                + Post a role
              </Link>
            )}
          </div>

          <div className="ml-1 min-w-0 flex-1 sm:max-w-[300px]">
            <DashboardSearchBar />
          </div>

          <button
            type="button"
            aria-label="Notifications"
            className="relative grid h-9 w-9 shrink-0 cursor-pointer place-content-center rounded-full text-foreground/55 transition hover:bg-secondary hover:text-foreground active:scale-90"
          >
            <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-[1.5px] border-surface bg-red-500" />
          </button>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-full py-1 pl-1 pr-1 transition sm:pr-3 ${menuOpen ? "bg-primary/10" : "hover:bg-secondary"}`}
            >
              <span className="grid h-9 w-9 place-content-center overflow-hidden rounded-full bg-foreground text-[11px] font-bold text-background">
                {user ? getInitials(user.name) : "—"}
              </span>
              <span className="hidden min-w-0 text-left sm:block">
                <span className="block max-w-[140px] truncate text-[13px] font-bold leading-tight text-foreground">
                  {user?.name ?? tenant?.name ?? "Account"}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-foreground/40">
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
                <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-[0_20px_50px_-20px_rgba(var(--shadow-color),0.35)]">
                  <div className="px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-foreground">{user?.name}</p>
                    <p className="truncate text-xs text-foreground/45">{user?.email}</p>
                  </div>
                  <div className="my-1 h-px bg-border/70" />
                  <Link
                    href="/dashboard/settings"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-foreground/75 transition hover:bg-primary/5 hover:text-primary"
                  >
                    Settings
                  </Link>
                  {tenant && (
                    <Link
                      href={`/careers/${tenant.slug}`}
                      target="_blank"
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-foreground/75 transition hover:bg-primary/5 hover:text-primary"
                    >
                      View career page
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    disabled={signingOut}
                    className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
                  >
                    {signingOut ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <DashboardNav variant="mobile" tenantSlug={tenant?.slug} permissions={user?.permissions ?? []} />
    </header>
  );
}
