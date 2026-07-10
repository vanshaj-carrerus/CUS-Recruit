"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { SearchModal, useSearchShortcut } from "@/components/dashboard/search-modal";

export function DashboardHeader() {
  const [searchOpen, setSearchOpen] = useState(false);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useSearchShortcut(openSearch);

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

          <DashboardNav variant="desktop" />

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
            <button
              type="button"
              className="ml-1 flex items-center gap-2 rounded-lg border border-border bg-white px-2.5 py-1.5 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              <span className="grid h-6 w-6 place-content-center rounded-full bg-secondary text-[10px] font-bold text-primary">
                CD
              </span>
              <span className="hidden sm:inline">Couponed Demo</span>
            </button>
          </div>
        </div>

        <DashboardNav variant="mobile" />
      </header>

      <SearchModal open={searchOpen} onClose={closeSearch} />
    </>
  );
}
