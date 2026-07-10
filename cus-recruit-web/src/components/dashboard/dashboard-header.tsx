"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { SearchModal, useSearchShortcut } from "@/components/dashboard/search-modal";
import { useSession } from "@/hooks/use-session";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function DashboardHeader() {
  const router = useRouter();
  const { user, tenant } = useSession();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useSearchShortcut(openSearch);

  const handleSignOut = async () => {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center justify-between gap-6 px-6">
          <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5">
            <span className="grid h-8 w-8 place-content-center rounded-lg bg-primary text-sm font-bold text-white">
              C
            </span>
            <span className="hidden text-sm font-semibold text-foreground sm:block">
              CUS Recruit
            </span>
          </Link>

          <DashboardNav
            variant="desktop"
            tenantSlug={tenant?.slug}
            permissions={user?.permissions ?? []}
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Search"
              onClick={openSearch}
              className="grid h-9 w-9 place-content-center rounded-lg text-foreground/50 transition hover:bg-muted hover:text-foreground"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Notifications"
              className="relative grid h-9 w-9 place-content-center rounded-lg text-foreground/50 transition hover:bg-muted hover:text-foreground"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="ml-1 flex items-center gap-2 rounded-lg border border-border bg-white px-2.5 py-1.5 text-sm font-medium text-foreground transition hover:bg-muted"
              >
                <span className="grid h-6 w-6 place-content-center rounded-full bg-secondary text-[10px] font-bold text-primary">
                  {user ? getInitials(user.name) : "—"}
                </span>
                <span className="hidden max-w-[120px] truncate sm:inline">
                  {user?.name ?? tenant?.name ?? "Account"}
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
                  <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-xl border border-border bg-white shadow-[0_12px_40px_-16px_rgba(15,23,42,0.25)]">
                    <div className="border-b border-border px-4 py-3">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {user?.name}
                      </p>
                      <p className="truncate text-xs text-foreground/45">{user?.email}</p>
                    </div>
                    {tenant && (
                      <Link
                        href={`/careers/${tenant.slug}`}
                        target="_blank"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2.5 text-sm text-foreground/70 transition hover:bg-muted hover:text-foreground"
                      >
                        View career page
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleSignOut()}
                      disabled={signingOut}
                      className="w-full px-4 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-60"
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

      <SearchModal open={searchOpen} onClose={closeSearch} />
    </>
  );
}
