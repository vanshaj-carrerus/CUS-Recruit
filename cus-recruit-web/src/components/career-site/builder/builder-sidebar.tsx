"use client";

import { useState } from "react";

import { BuilderLayoutTree } from "@/components/career-site/builder/builder-layout-tree";
import type { CareerSitePage } from "@/lib/career-site/types";
import { countBlocksInTree } from "@/lib/career-site/utils";

const PAGE_ICONS: Record<string, string> = {
  home: "⌂",
  briefcase: "💼",
  grid: "▦",
  layers: "☰",
  "map-pin": "📍",
  users: "👥",
  newspaper: "📰",
  message: "💬",
  file: "📄",
};

const PAGE_TYPE_LABELS: Record<string, string> = {
  home: "Home",
  jobs: "Jobs",
  job: "Job template",
  custom: "Page",
  system: "System",
};

type SidebarTab = "pages" | "structure";

export function BuilderSidebar({
  pages,
  activePageId,
  selectedBlockId,
  onSelectPage,
  onSelectBlock,
  onDuplicateBlock,
  onDeleteBlock,
  onAddPage,
  onDeletePage,
}: {
  pages: CareerSitePage[];
  activePageId: string;
  selectedBlockId: string | null;
  onSelectPage: (pageId: string) => void;
  onSelectBlock: (blockId: string) => void;
  onDuplicateBlock: (blockId: string) => void;
  onDeleteBlock: (blockId: string) => void;
  onAddPage: () => void;
  onDeletePage: (pageId: string) => void;
}) {
  const [tab, setTab] = useState<SidebarTab>("pages");
  const sorted = [...pages].sort((a, b) => a.order - b.order);

  return (
    <aside className="flex min-h-0 w-72 shrink-0 flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#12151a]/90 text-white shadow-[0_8px_30px_-18px_rgba(0,0,0,0.5)] backdrop-blur-sm">
      <div className="shrink-0 border-b border-white/[0.06] p-3">
        <div className="mb-3 flex rounded-full bg-black/35 p-0.5">
          <button
            type="button"
            onClick={() => setTab("pages")}
            className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              tab === "pages"
                ? "bg-white/[0.14] text-white shadow-sm"
                : "text-white/45 hover:text-white/80"
            }`}
          >
            Pages
          </button>
          <button
            type="button"
            onClick={() => setTab("structure")}
            className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              tab === "structure"
                ? "bg-white/[0.14] text-white shadow-sm"
                : "text-white/45 hover:text-white/80"
            }`}
          >
            Structure
          </button>
        </div>

        {tab === "pages" && (
          <div className="flex items-center justify-between px-0.5">
            <div>
              <p className="text-sm font-semibold tracking-tight">Pages</p>
              <p className="text-[11px] text-white/40">
                {sorted.length} page{sorted.length !== 1 ? "s" : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={onAddPage}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-base transition hover:border-primary/50 hover:bg-primary hover:text-white"
              aria-label="Add page"
              title="Add page"
            >
              +
            </button>
          </div>
        )}
      </div>

      {tab === "pages" ? (
        <>
          <div className="career-site-builder-scroll min-h-0 flex-1 overflow-y-auto py-2">
            {sorted.map((page) => {
              const active = page.id === activePageId;
              const canDelete = page.pageType === "custom";
              const blockCount = countBlocksInTree(page.blocks);
              const isJobTemplate = page.pageType === "job";

              return (
                <div
                  key={page.id}
                  className={`group mx-2 mb-0.5 flex items-center gap-2 rounded-xl px-2.5 py-2 transition ${
                    active
                      ? "bg-primary/90 text-white shadow-sm shadow-primary/20"
                      : "text-white/70 hover:bg-white/[0.06]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectPage(page.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sm ${
                        active ? "bg-white/20" : "bg-white/5"
                      }`}
                    >
                      {PAGE_ICONS[page.icon] ?? PAGE_ICONS.file}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{page.title}</span>
                      <span className={`text-[10px] ${active ? "text-white/70" : "text-white/35"}`}>
                        {PAGE_TYPE_LABELS[page.pageType] ?? "Page"}
                        {isJobTemplate
                          ? " · all roles"
                          : blockCount > 0
                            ? ` · ${blockCount} blocks`
                            : ""}
                      </span>
                    </span>
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => onDeletePage(page.id)}
                      className={`shrink-0 rounded p-1 text-xs transition ${
                        active
                          ? "text-white/70 hover:bg-white/20 hover:text-white"
                          : "text-white/0 group-hover:text-red-400 hover:!bg-red-500/10 hover:!text-red-300"
                      }`}
                      aria-label={`Delete ${page.title}`}
                      title="Delete page"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="shrink-0 border-t border-white/[0.06] p-3">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
              <p className="text-xs font-semibold text-white/70">Tip</p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/40">
                Use Structure to inspect nested blocks inside sections and columns.
              </p>
            </div>
          </div>
        </>
      ) : (
        <BuilderLayoutTree
          pages={pages}
          activePageId={activePageId}
          selectedBlockId={selectedBlockId}
          onSelectPage={onSelectPage}
          onSelectBlock={onSelectBlock}
          onDuplicateBlock={onDuplicateBlock}
          onDeleteBlock={onDeleteBlock}
        />
      )}
    </aside>
  );
}
