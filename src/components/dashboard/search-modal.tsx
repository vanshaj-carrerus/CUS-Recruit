"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type Filter = "all" | "jobs" | "candidates" | "pages" | "actions" | "views";

type SearchItem = {
  id: string;
  label: string;
  subtitle?: string;
  initials: string;
  color: string;
  category: Filter;
  href?: string;
  action?: () => void;
};

const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "jobs", label: "Jobs" },
  { key: "candidates", label: "Candidates" },
  { key: "pages", label: "Pages" },
  { key: "actions", label: "Actions" },
  { key: "views", label: "Views" },
];

const recentVisits: SearchItem[] = [
  {
    id: "visit-1",
    label: "Clary Sandin Sales",
    initials: "CS",
    color: "bg-amber-100 text-amber-600",
    category: "candidates",
    href: "#",
  },
  {
    id: "visit-2",
    label: "Account Manager",
    initials: "A",
    color: "bg-rose-100 text-rose-600",
    category: "jobs",
    href: "/dashboard",
  },
  {
    id: "visit-3",
    label: "Applications",
    initials: "AP",
    color: "bg-sky-100 text-sky-600",
    category: "pages",
    href: "/dashboard/applications",
  },
];

const actionItems: SearchItem[] = [
  {
    id: "action-1",
    label: "Add candidate",
    initials: "+",
    color: "bg-muted text-foreground/60",
    category: "actions",
  },
  {
    id: "action-2",
    label: "Add referral",
    initials: "+",
    color: "bg-muted text-foreground/60",
    category: "actions",
  },
  {
    id: "action-3",
    label: "Add job",
    initials: "+",
    color: "bg-muted text-foreground/60",
    category: "actions",
    href: "/dashboard",
  },
  {
    id: "action-4",
    label: "New requisition",
    initials: "+",
    color: "bg-muted text-foreground/60",
    category: "actions",
  },
];

function matchesFilter(item: SearchItem, filter: Filter) {
  return filter === "all" || item.category === filter;
}

function matchesQuery(item: SearchItem, query: string) {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return (
    item.label.toLowerCase().includes(q) ||
    (item.subtitle?.toLowerCase().includes(q) ?? false)
  );
}

function SearchRow({
  item,
  selected,
  onSelect,
  onClose,
}: {
  item: SearchItem;
  selected: boolean;
  onSelect: () => void;
  onClose: () => void;
}) {
  const className = `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
    selected
      ? "bg-primary text-white"
      : "text-foreground hover:bg-muted"
  }`;

  const content = (
    <>
      <span
        className={`grid h-8 w-8 shrink-0 place-content-center rounded-full text-xs font-bold ${
          selected ? "bg-white/20 text-white" : item.color
        }`}
      >
        {item.initials}
      </span>
      <span className="font-medium">{item.label}</span>
    </>
  );

  if (item.href) {
    return (
      <Link href={item.href} onClick={onClose} className={className} onMouseEnter={onSelect}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClose} className={className} onMouseEnter={onSelect}>
      {content}
    </button>
  );
}

export function SearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredRecent = useMemo(
    () => recentVisits.filter((item) => matchesFilter(item, filter) && matchesQuery(item, query)),
    [filter, query]
  );

  const filteredActions = useMemo(
    () => actionItems.filter((item) => matchesFilter(item, filter) && matchesQuery(item, query)),
    [filter, query]
  );

  const flatItems = useMemo(
    () => [...filteredRecent, ...filteredActions],
    [filteredRecent, filteredActions]
  );

  useEffect(() => {
    if (!open) {
      setQuery("");
      setFilter("all");
      setSelectedIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, filter]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, flatItems.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Escape") {
        onClose();
      }
    },
    [flatItems.length, onClose]
  );

  if (!open) return null;

  let rowIndex = 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <button
        type="button"
        aria-label="Close search"
        className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="surface-elevated relative w-full max-w-xl overflow-hidden rounded-xl border border-border bg-white shadow-[0_24px_80px_-20px_rgba(15,23,42,0.18)]"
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
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What do you want to do?"
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/40"
          />
        </div>

        <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                filter === f.key
                  ? "border-primary/30 bg-secondary text-primary"
                  : "border-border bg-muted text-foreground/60 hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="max-h-[min(50vh,420px)] overflow-y-auto px-2 py-2">
          {filteredRecent.length > 0 && (
            <section className="mb-2">
              <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
                Recent visits
              </p>
              <div className="space-y-0.5">
                {filteredRecent.map((item) => {
                  const index = rowIndex++;
                  return (
                    <SearchRow
                      key={item.id}
                      item={item}
                      selected={selectedIndex === index}
                      onSelect={() => setSelectedIndex(index)}
                      onClose={onClose}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {filteredActions.length > 0 && (
            <section>
              <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
                Actions
              </p>
              <div className="space-y-0.5">
                {filteredActions.map((item) => {
                  const index = rowIndex++;
                  return (
                    <SearchRow
                      key={item.id}
                      item={item}
                      selected={selectedIndex === index}
                      onSelect={() => setSelectedIndex(index)}
                      onClose={onClose}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {flatItems.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-foreground/45">
              No results found
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-1.5 border-t border-border px-4 py-2.5 text-xs text-foreground/40">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
            />
          </svg>
          Shortcuts
        </div>
      </div>
    </div>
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
