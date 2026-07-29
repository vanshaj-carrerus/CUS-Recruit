"use client";

import Link from "next/link";

import {
  SEARCH_FILTERS,
  type SearchFilter,
  type SearchItem,
} from "@/components/dashboard/search-types";

function SearchRow({
  item,
  selected,
  onSelect,
  onActivate,
}: {
  item: SearchItem;
  selected: boolean;
  onSelect: () => void;
  onActivate: () => void;
}) {
  const className = `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
    selected ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
  }`;

  const content = (
    <>
      <span
        className={`grid h-8 w-8 shrink-0 place-content-center rounded-full text-xs font-bold ${
          selected ? "bg-primary-foreground/20 text-primary-foreground" : item.color
        }`}
      >
        {item.initials}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{item.label}</span>
        {item.subtitle ? (
          <span
            className={`block truncate text-xs ${
              selected ? "text-primary-foreground/70" : "text-foreground/45"
            }`}
          >
            {item.subtitle}
          </span>
        ) : null}
      </span>
    </>
  );

  if (item.href) {
    return (
      <Link
        href={item.href}
        onClick={(e) => {
          e.preventDefault();
          onActivate();
        }}
        className={className}
        onMouseEnter={onSelect}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onActivate}
      className={className}
      onMouseEnter={onSelect}
    >
      {content}
    </button>
  );
}

function ResultSection({
  title,
  items,
  selectedIndex,
  startIndex,
  onSelectIndex,
  onActivate,
}: {
  title: string;
  items: SearchItem[];
  selectedIndex: number;
  startIndex: number;
  onSelectIndex: (index: number) => void;
  onActivate: (item: SearchItem) => void;
}) {
  if (items.length === 0) return null;

  return (
    <section className="mb-2">
      <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
        {title}
      </p>
      <div className="space-y-0.5">
        {items.map((item, offset) => {
          const index = startIndex + offset;
          return (
            <SearchRow
              key={item.id}
              item={item}
              selected={selectedIndex === index}
              onSelect={() => onSelectIndex(index)}
              onActivate={() => onActivate(item)}
            />
          );
        })}
      </div>
    </section>
  );
}

export function SearchResultsPanel({
  filter,
  onFilterChange,
  sections,
  flatItems,
  selectedIndex,
  onSelectIndex,
  onActivate,
  isLoading,
  isDebouncing,
  searching,
  query,
  showFilters = true,
  className = "",
}: {
  filter: SearchFilter;
  onFilterChange: (filter: SearchFilter) => void;
  sections: { title: string; items: SearchItem[] }[];
  flatItems: SearchItem[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  onActivate: (item: SearchItem) => void;
  isLoading: boolean;
  isDebouncing: boolean;
  searching: boolean;
  query: string;
  showFilters?: boolean;
  className?: string;
}) {
  const sectionStarts: number[] = [];
  let sectionOffset = 0;
  for (const section of sections) {
    sectionStarts.push(sectionOffset);
    sectionOffset += section.items.length;
  }

  return (
    <div className={className}>
      {showFilters ? (
        <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3">
          {SEARCH_FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => onFilterChange(f.key)}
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
      ) : null}

      <div className="max-h-[min(50vh,420px)] overflow-y-auto px-2 py-2">
        {isLoading || isDebouncing ? (
          <p className="px-3 py-4 text-center text-xs text-foreground/40">
            {isDebouncing ? "Waiting…" : "Searching…"}
          </p>
        ) : null}

        {sections.map((section, sectionIndex) => (
          <ResultSection
            key={section.title}
            title={section.title}
            items={section.items}
            selectedIndex={selectedIndex}
            startIndex={sectionStarts[sectionIndex] ?? 0}
            onSelectIndex={onSelectIndex}
            onActivate={onActivate}
          />
        ))}

        {flatItems.length === 0 && !isLoading && !isDebouncing ? (
          <p className="px-3 py-8 text-center text-sm text-foreground/45">
            {searching ? `No results for “${query}”` : "No results found"}
          </p>
        ) : null}
      </div>
    </div>
  );
}
