"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { SearchModal, useSearchShortcut } from "@/components/dashboard/search-modal";
import { Logo } from "@/components/ui/logo";
import { useSession } from "@/hooks/use-session";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function TenantAdminHeader() {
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
      <header className="glass-header sticky top-0 z-40">
        <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-8">
            <Logo href="/dashboard" subtitle="Workspace" />

            <DashboardNav
              variant="desktop"
              tenantSlug={tenant?.slug}
              permissions={user?.permissions ?? []}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              className="hidden items-center gap-2 rounded-xl border border-border/70 bg-muted/50 px-3 py-1.5 text-xs text-foreground/50 transition hover:border-primary/25 hover:bg-muted hover:text-foreground/75 sm:flex"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span>Search</span>
              <kbd className="rounded-md border border-border/80 bg-surface px-1.5 py-0.5 text-[10px] font-medium text-foreground/35">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              aria-label="Search"
              onClick={openSearch}
              className="grid h-9 w-9 place-content-center rounded-xl text-foreground/50 transition hover:bg-muted hover:text-foreground sm:hidden"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="flex items-center gap-2 rounded-xl border border-border/70 bg-surface/80 px-2 py-1.5 text-sm font-medium text-foreground shadow-sm transition hover:bg-muted"
              >
                <span className="brand-mark grid h-7 w-7 place-content-center text-[10px]">
                  {user ? getInitials(user.name) : "—"}
                </span>
                <span className="hidden max-w-[120px] truncate text-xs sm:inline">
                  {user?.name ?? tenant?.name ?? "Account"}
                </span>
                <svg
                  className={`hidden h-3.5 w-3.5 text-foreground/40 transition sm:block ${menuOpen ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {menuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close menu"
                    className="fixed inset-0 z-40"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="modal-panel animate-scale-in absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl">
                    <div className="border-b border-border/60 px-4 py-3">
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

      <SearchModal open={searchOpen} onClose={closeSearch} />
    </>
  );
}
