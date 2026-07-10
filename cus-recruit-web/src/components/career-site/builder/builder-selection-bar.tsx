"use client";

import type { BlockType } from "@/lib/career-site/types";
import { canBlockHoldChildren } from "@/lib/career-site/utils";

export function BuilderSelectionBar({
  blockLabel,
  blockType,
  childCount,
  onDuplicate,
  onDelete,
}: {
  blockLabel: string;
  blockType: string;
  childCount: number;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const isContainer = canBlockHoldChildren(blockType as BlockType);

  return (
    <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#151a22] px-4 py-2 text-white">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{blockLabel}</p>
        <p className="text-[11px] text-white/40">
          <span className="capitalize">{blockType.replace("-", " ")}</span>
          {isContainer && childCount > 0 && (
            <>
              <span className="text-white/20"> · </span>
              {childCount} nested block{childCount !== 1 ? "s" : ""}
            </>
          )}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onDuplicate}
          className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:border-primary/40 hover:bg-primary/10 hover:text-white"
          title="Duplicate selected block"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          Duplicate
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-200 transition hover:bg-red-500/20"
          title="Delete selected block"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </svg>
          Delete
        </button>
      </div>
    </div>
  );
}
