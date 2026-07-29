"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { AddCandidateModal } from "@/components/dashboard/add-candidate-modal";
import { SearchResultsPanel } from "@/components/dashboard/search-results-panel";
import { useDashboardSearch } from "@/hooks/use-dashboard-search";

export function SearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const onNavigateRef = useRef<() => void>(() => {});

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

  useEffect(() => {
    if (!open) return;

    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 0);

    return () => {
      document.body.style.overflow = "";
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const handleClose = useCallback(() => {
    reset();
    setShowShortcuts(false);
    onClose();
  }, [onClose, reset]);

  useEffect(() => {
    onNavigateRef.current = handleClose;
  }, [handleClose]);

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
        if (showShortcuts) {
          setShowShortcuts(false);
          return;
        }
        handleClose();
      }
    },
    [activateItem, flatItems, handleClose, onClose, selectedIndex, setSelectedIndex, showShortcuts],
  );

  if (!open && !addOpen && !toast) return null;

  return (
    <>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <button
            type="button"
            aria-label="Close search"
            className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px]"
            onClick={handleClose}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            className="surface-elevated relative w-full max-w-xl overflow-hidden rounded-xl border border-border bg-surface shadow-[0_24px_80px_-20px_rgba(var(--shadow-color),0.18)]"
            onKeyDown={handleKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
              <svg
                className="h-5 w-5 shrink-0 text-foreground/40"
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
              <input
                ref={inputRef}
                autoFocus
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="What do you want to do?"
                className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/40"
              />
              {isLoading || isDebouncing ? (
                <span className="shrink-0 text-[11px] text-foreground/35">
                  {isDebouncing ? "Waiting…" : "Searching…"}
                </span>
              ) : null}
            </div>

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
              onActivate={activateItem}
              isLoading={isLoading}
              isDebouncing={isDebouncing}
              searching={searching}
              query={q}
            />

            <div className="relative flex items-center justify-end border-t border-border px-4 py-2.5">
              <button
                type="button"
                onClick={() => setShowShortcuts((value) => !value)}
                className="flex items-center gap-1.5 text-xs text-foreground/40 transition hover:text-foreground/70"
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                  />
                </svg>
                Shortcuts
              </button>

              {showShortcuts ? (
                <div className="absolute bottom-full right-3 mb-2 w-56 rounded-lg border border-border bg-surface p-3 text-xs text-foreground/70 shadow-lg">
                  <ul className="space-y-2">
                    <li className="flex items-center justify-between gap-3">
                      <span>Open search</span>
                      <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">
                        ⌘K
                      </kbd>
                    </li>
                    <li className="flex items-center justify-between gap-3">
                      <span>Navigate</span>
                      <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">
                        ↑ ↓
                      </kbd>
                    </li>
                    <li className="flex items-center justify-between gap-3">
                      <span>Select</span>
                      <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">
                        Enter
                      </kbd>
                    </li>
                    <li className="flex items-center justify-between gap-3">
                      <span>Close</span>
                      <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">
                        Esc
                      </kbd>
                    </li>
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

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

export { useSearchShortcut } from "@/components/dashboard/dashboard-search-bar";
