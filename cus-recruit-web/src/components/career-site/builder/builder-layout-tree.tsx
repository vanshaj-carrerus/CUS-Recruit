"use client";

import { useMemo, useState } from "react";

import type { CareerSiteBlock, CareerSitePage } from "@/lib/career-site/types";
import {
  canBlockHoldChildren,
  countBlocksInTree,
  getBlockLabel,
} from "@/lib/career-site/utils";

const BLOCK_ICONS: Record<string, string> = {
  section: "▭",
  hero: "◆",
  heading: "H",
  paragraph: "¶",
  button: "⬚",
  image: "🖼",
  "jobs-list": "💼",
  divider: "—",
  columns: "▥",
  banner: "▬",
  spacer: "↕",
  card: "▢",
  "job-hero": "◆",
  "job-description": "📄",
  "job-meta": "ℹ",
  "job-requirements": "✓",
  "job-apply": "✉",
};

function BlockTreeNode({
  block,
  depth,
  selectedBlockId,
  onSelectBlock,
  onDuplicateBlock,
  onDeleteBlock,
  defaultExpanded,
}: {
  block: CareerSiteBlock;
  depth: number;
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string) => void;
  onDuplicateBlock: (blockId: string) => void;
  onDeleteBlock: (blockId: string) => void;
  defaultExpanded?: boolean;
}) {
  const hasChildren = Boolean(block.children?.length);
  const isContainer = canBlockHoldChildren(block.type);
  const [expanded, setExpanded] = useState(defaultExpanded ?? depth < 2);
  const isSelected = selectedBlockId === block.id;
  const label = getBlockLabel(block);

  return (
    <div>
      <div
        className={`group flex items-center gap-1 rounded-md pr-1 transition ${
          isSelected ? "bg-primary/90 text-white" : "text-white/70 hover:bg-white/5"
        }`}
        style={{ paddingLeft: `${depth * 12 + 4}px` }}
      >
        {hasChildren || isContainer ? (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] ${
              isSelected ? "hover:bg-white/20" : "hover:bg-white/10"
            }`}
            aria-label={expanded ? "Collapse" : "Expand"}
          >
            {expanded ? "▾" : "▸"}
          </button>
        ) : (
          <span className="h-5 w-5 shrink-0" />
        )}

        <button
          type="button"
          onClick={() => onSelectBlock(block.id)}
          className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left"
        >
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] ${
              isSelected ? "bg-white/20" : "bg-white/5"
            }`}
          >
            {BLOCK_ICONS[block.type] ?? "•"}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-medium">{label}</span>
            <span className={`text-[10px] capitalize ${isSelected ? "text-white/60" : "text-white/30"}`}>
              {block.type.replace("-", " ")}
              {isContainer && block.children?.length
                ? ` · ${block.children.length} child${block.children.length !== 1 ? "ren" : ""}`
                : ""}
            </span>
          </span>
        </button>

        <div
          className={`flex shrink-0 items-center gap-0.5 transition ${
            isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onDuplicateBlock(block.id);
            }}
            className={`rounded p-1 text-[10px] transition ${
              isSelected
                ? "text-white/70 hover:bg-white/20"
                : "text-white/40 hover:bg-white/10 hover:text-white/80"
            }`}
            title="Duplicate"
            aria-label={`Duplicate ${label}`}
          >
            ⧉
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onDeleteBlock(block.id);
            }}
            className={`rounded p-1 text-[10px] transition ${
              isSelected
                ? "text-red-200 hover:bg-red-500/20"
                : "text-white/40 hover:bg-red-500/10 hover:text-red-300"
            }`}
            title="Delete"
            aria-label={`Delete ${label}`}
          >
            ×
          </button>
        </div>
      </div>

      {expanded && hasChildren && (
        <div>
          {block.children!.map((child) => (
            <BlockTreeNode
              key={child.id}
              block={child}
              depth={depth + 1}
              selectedBlockId={selectedBlockId}
              onSelectBlock={onSelectBlock}
              onDuplicateBlock={onDuplicateBlock}
              onDeleteBlock={onDeleteBlock}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PageTreeNode({
  page,
  isActivePage,
  selectedBlockId,
  onSelectPage,
  onSelectBlock,
  onDuplicateBlock,
  onDeleteBlock,
}: {
  page: CareerSitePage;
  isActivePage: boolean;
  selectedBlockId: string | null;
  onSelectPage: (pageId: string) => void;
  onSelectBlock: (blockId: string) => void;
  onDuplicateBlock: (blockId: string) => void;
  onDeleteBlock: (blockId: string) => void;
}) {
  const [expanded, setExpanded] = useState(isActivePage);
  const blockCount = countBlocksInTree(page.blocks);

  return (
    <div className="mb-1">
      <div
        className={`flex items-center gap-1 rounded-lg px-1 transition ${
          isActivePage ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
        }`}
      >
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[10px] text-white/50 hover:bg-white/10"
          aria-label={expanded ? "Collapse page" : "Expand page"}
        >
          {expanded ? "▾" : "▸"}
        </button>
        <button
          type="button"
          onClick={() => onSelectPage(page.id)}
          className="flex min-w-0 flex-1 items-center gap-2 py-2 text-left"
        >
          <span className="truncate text-xs font-semibold text-white/85">{page.title}</span>
          <span className="shrink-0 text-[10px] text-white/35">
            {blockCount} block{blockCount !== 1 ? "s" : ""}
          </span>
        </button>
      </div>

      {expanded && (
        <div className="mt-0.5 border-l border-white/10 ml-3 pl-1">
          {page.blocks.length === 0 ? (
            <p className="px-3 py-2 text-[11px] text-white/30">No blocks on this page</p>
          ) : (
            page.blocks.map((block) => (
              <BlockTreeNode
                key={block.id}
                block={block}
                depth={0}
                selectedBlockId={selectedBlockId}
                onSelectBlock={onSelectBlock}
                onDuplicateBlock={onDuplicateBlock}
                onDeleteBlock={onDeleteBlock}
                defaultExpanded={isActivePage}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function BuilderLayoutTree({
  pages,
  activePageId,
  selectedBlockId,
  onSelectPage,
  onSelectBlock,
  onDuplicateBlock,
  onDeleteBlock,
}: {
  pages: CareerSitePage[];
  activePageId: string;
  selectedBlockId: string | null;
  onSelectPage: (pageId: string) => void;
  onSelectBlock: (blockId: string) => void;
  onDuplicateBlock: (blockId: string) => void;
  onDeleteBlock: (blockId: string) => void;
}) {
  const sorted = useMemo(
    () => [...pages].sort((a, b) => a.order - b.order),
    [pages],
  );

  return (
    <div className="career-site-builder-scroll min-h-0 flex-1 overflow-y-auto p-2">
      <div className="mb-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
        <p className="text-xs font-semibold text-white/70">Site structure</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-white/40">
          Full layout of pages and nested blocks. Click to select and edit.
        </p>
      </div>

      {sorted.map((page) => (
        <PageTreeNode
          key={page.id}
          page={page}
          isActivePage={page.id === activePageId}
          selectedBlockId={selectedBlockId}
          onSelectPage={onSelectPage}
          onSelectBlock={onSelectBlock}
          onDuplicateBlock={onDuplicateBlock}
          onDeleteBlock={onDeleteBlock}
        />
      ))}
    </div>
  );
}
