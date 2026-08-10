"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { AddCandidateModal } from "@/components/dashboard/add-candidate-modal";
import { SearchResultsPanel } from "@/components/dashboard/search-results-panel";
import type { SearchItem } from "@/components/dashboard/search-types";
import { useDashboardSearch } from "@/hooks/use-dashboard-search";

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  );
}

export function DashboardSearchBar() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const onNavigateRef = useRef<() => void>(() => setOpen(false));

  const search = useDashboardSearch({
    enabled: open,
    onNavigate: () => onNavigateRef.current(),
  });

  const {
    query,
    setQuery,
    filter,
    setFilter,
    selectedIndex,
    setSelectedIndex,
    sections,
    flatItems,
    activateItem,
    isLoading,
    isDebouncing,
    searching,
    q,
    addOpen,
    setAddOpen,
    addJobs,
    isAdding,
    handleAddCandidate,
    toast,
    reset,
  } = search;

  const close = useCallback(() => {
    setOpen(false);
    reset();
  }, [reset]);

  useEffect(() => {
    onNavigateRef.current = close;
  }, [close]);

  const openSearch = useCallback(() => {
    setOpen(true);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [openSearch]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        close();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [close, open, reset]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (flatItems.length === 0) return;
        setSelectedIndex((i) => Math.min(i + 1, flatItems.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = flatItems[selectedIndex];
        if (item) activateItem(item);
      } else if (e.key === "Escape") {
        e.preventDefault();
        close();
        inputRef.current?.blur();
      }
    },
    [activateItem, close, flatItems, selectedIndex, setSelectedIndex],
  );

  return (
    <>
    {/* blur background */}
      <div ref={rootRef} className="relative backdrop-blur-xl w-full min-w-0 max-w-[320px] xl:max-w-[380px]">
        <div
          className={`flex h-10 items-center gap-2.5 rounded-xl border bg-muted/40 px-3 transition ${
            open
              ? "border-primary/35 bg-surface shadow-[0_8px_24px_-12px_rgba(var(--primary-shadow),0.25)] ring-2 ring-primary/10"
              : "border-border hover:border-primary/25 hover:bg-muted/60"
          }`}
        >
          <SearchIcon className="h-4 w-4 shrink-0 text-foreground/40" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search jobs, candidates, pages…"
            aria-label="Search dashboard"
            aria-controls="dashboard-search-results"
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/40"
          />
          <kbd className="hidden shrink-0 rounded-md border border-border bg-surface px-1.5 py-0.5 text-[10px] font-medium text-foreground/35 sm:inline-block">
            ⌘K
          </kbd>
        </div>

        {open ? (
          <div
            id="dashboard-search-results"
            role="listbox"
            className="surface-elevated absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-xl border border-border bg-surface shadow-[0_24px_80px_-20px_rgba(var(--shadow-color),0.18)]"
          >
            <SearchResultsPanel
              filter={filter}
              onFilterChange={(value) => {
                setFilter(value);
                setSelectedIndex(0);
              }}
              sections={sections}
              flatItems={flatItems}
              selectedIndex={selectedIndex}
              onSelectIndex={setSelectedIndex}
              onActivate={(item: SearchItem) => activateItem(item)}
              isLoading={isLoading}
              isDebouncing={isDebouncing}
              searching={searching}
              query={q}
            />
          </div>
        ) : null}
      </div>

      <AddCandidateModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAddCandidate}
        isSubmitting={isAdding}
        jobs={addJobs}
      />

      {toast ? (
        <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground shadow-lg">
          {toast}
        </div>
      ) : null}
    </>
  );
}

export function useSearchShortcut(onOpen: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpen();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onOpen]);
}
