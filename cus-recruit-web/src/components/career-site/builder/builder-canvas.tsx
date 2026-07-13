"use client";

import { useMemo } from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { BlockRenderer } from "@/components/career-site/blocks/block-renderer";
import type {
  CareerJobContext,
  CareerSiteBlock,
  CareerSitePage,
  CareerSiteTheme,
  PublishedJobSummary,
  ViewportMode,
} from "@/lib/career-site/types";
import { VIEWPORT_BREAKPOINTS } from "@/lib/career-site/types";
import { countBlocksInTree, flattenBlockIds, moveBlockInTree } from "@/lib/career-site/utils";

function viewportWidth(viewport: ViewportMode) {
  if (viewport === "tablet") return `${VIEWPORT_BREAKPOINTS.tablet}px`;
  if (viewport === "mobile") return "390px";
  return "100%";
}

function viewportLabel(viewport: ViewportMode) {
  if (viewport === "tablet") return `${VIEWPORT_BREAKPOINTS.tablet}px`;
  if (viewport === "mobile") return "390px";
  return "Full width";
}

function BuilderSortableBlock({
  block,
  theme,
  jobs,
  tenantSlug,
  tenantName,
  jobContext,
  viewport,
  editMode,
  selectedBlockId,
  onSelect,
  onUpdateContent,
}: {
  block: CareerSiteBlock;
  theme: CareerSiteTheme;
  jobs: PublishedJobSummary[];
  tenantSlug: string;
  tenantName: string;
  jobContext?: CareerJobContext | null;
  viewport: ViewportMode;
  editMode: boolean;
  selectedBlockId: string | null;
  onSelect: (blockId: string) => void;
  onUpdateContent: (blockId: string, content: Record<string, unknown>) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: block.id, disabled: !editMode });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} className="group/block relative">
      {editMode && (
        <button
          type="button"
          className="absolute -left-3 top-3 z-10 flex h-7 w-7 cursor-grab items-center justify-center rounded-md border border-white/20 bg-[#12151a] text-white/70 opacity-0 shadow-lg transition group-hover/block:opacity-100 active:cursor-grabbing"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="9" cy="6" r="1.5" />
            <circle cx="15" cy="6" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="9" cy="18" r="1.5" />
            <circle cx="15" cy="18" r="1.5" />
          </svg>
        </button>
      )}
      <BlockRenderer
        block={block}
        theme={theme}
        jobs={jobs}
        tenantSlug={tenantSlug}
        tenantName={tenantName}
        jobContext={jobContext}
        viewport={viewport}
        editMode={editMode}
        selectedBlockId={selectedBlockId}
        onSelect={onSelect}
        onUpdateContent={onUpdateContent}
        renderChildBlock={(child) => (
          <BuilderSortableBlock
            block={child}
            theme={theme}
            jobs={jobs}
            tenantSlug={tenantSlug}
            tenantName={tenantName}
            jobContext={jobContext}
            viewport={viewport}
            editMode={editMode}
            selectedBlockId={selectedBlockId}
            onSelect={onSelect}
            onUpdateContent={onUpdateContent}
          />
        )}
      />
      {editMode && (block.type === "hero" || block.type === "job-hero") && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center pt-4">
          <div
            className="grid h-10 w-10 place-content-center rounded-full text-sm font-bold text-white shadow-md"
            style={{ backgroundColor: theme.primaryColor }}
          >
            {tenantName.charAt(0)}
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyCanvasState({ editMode }: { editMode: boolean }) {
  if (!editMode) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center px-8 py-16 text-center">
        <p className="text-sm opacity-50">This page has no content yet.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center border-2 border-dashed border-black/10 px-8 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-black/5 text-xl">
        +
      </div>
      <p className="text-sm font-medium opacity-70">Start building your page</p>
      <p className="mt-1 max-w-xs text-xs opacity-45">
        Add a section container first, then place elements inside it from the block palette.
      </p>
    </div>
  );
}

export function BuilderCanvas({
  page,
  pages,
  theme,
  jobs,
  tenantSlug,
  tenantName,
  jobContext,
  viewport,
  editMode,
  selectedBlockId,
  onSelectBlock,
  onReorderBlocks,
  onUpdateContent,
}: {
  page: CareerSitePage;
  pages: CareerSitePage[];
  theme: CareerSiteTheme;
  jobs: PublishedJobSummary[];
  tenantSlug: string;
  tenantName: string;
  jobContext?: CareerJobContext | null;
  viewport: ViewportMode;
  editMode: boolean;
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string | null) => void;
  onReorderBlocks: (blocks: CareerSiteBlock[]) => void;
  onUpdateContent: (blockId: string, content: Record<string, unknown>) => void;
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const blockCount = useMemo(() => countBlocksInTree(page.blocks), [page.blocks]);
  const sortableIds = useMemo(() => flattenBlockIds(page.blocks), [page.blocks]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    onReorderBlocks(
      moveBlockInTree(page.blocks, String(active.id), String(over.id)),
    );
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-white/5 bg-[#0a0c0f]/80 px-4 py-2">
        <div className="flex items-center gap-2 text-xs text-white/50">
          <span className="font-medium text-white/70">{page.title}</span>
          <span className="text-white/20">·</span>
          <span>{blockCount} block{blockCount !== 1 ? "s" : ""}</span>
        </div>
        <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-white/50">
          {viewportLabel(viewport)}
        </span>
      </div>

      <div className="career-site-builder-scroll career-site-canvas-grid min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-6">
        <div className="mx-auto w-full" style={{ maxWidth: viewport === "desktop" ? "1280px" : viewportWidth(viewport) }}>
          <div
            className="h-fit min-h-[min(80vh,720px)] overflow-x-hidden rounded-xl border border-white/10 bg-white shadow-2xl shadow-black/40 transition-all"
            style={{
              width: "100%",
              maxWidth: "100%",
              backgroundColor: theme.backgroundColor,
              color: theme.textColor,
            }}
            onClick={() => editMode && onSelectBlock(null)}
          >
            {editMode && (
              <div
                className="flex items-center justify-center gap-2 border-b px-4 py-2 text-center text-[11px] font-medium text-amber-800"
                style={{ backgroundColor: "#fef3c7" }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Draft preview — publish to make changes live
              </div>
            )}

            {theme.showHeader !== false && (
              <header className="flex h-14 items-center justify-between gap-3 border-b px-4">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="grid h-8 w-8 shrink-0 place-content-center rounded-lg text-xs font-bold text-white"
                    style={{ backgroundColor: theme.primaryColor }}
                  >
                    {tenantName.charAt(0)}
                  </span>
                  <span className="truncate text-sm font-semibold">{tenantName}</span>
                </div>
                {theme.showNav !== false && (
                  <nav className="hidden min-w-0 items-center gap-1 overflow-hidden md:flex">
                    {pages
                      .filter((item) => item.visible && item.pageType !== "job")
                      .slice(0, 5)
                      .map((navPage) => (
                        <span
                          key={navPage.id}
                          className="truncate rounded-md px-2 py-1 text-[11px] font-medium opacity-70"
                          style={{
                            color:
                              page.id === navPage.id
                                ? theme.primaryColor
                                : theme.textColor,
                          }}
                        >
                          {navPage.title}
                        </span>
                      ))}
                  </nav>
                )}
              </header>
            )}

            {page.pageType === "job" && (
              <div className="border-b px-4 py-2 text-center text-[11px] text-black/50">
                Previewing with sample job data — live pages use each published role
              </div>
            )}

            <div className="w-full max-w-full overflow-x-hidden">
              {page.blocks.length === 0 ? (
                <EmptyCanvasState editMode={editMode} />
              ) : editMode ? (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
                    {page.blocks.map((block) => (
                      <BuilderSortableBlock
                        key={block.id}
                        block={block}
                        theme={theme}
                        jobs={jobs}
                        tenantSlug={tenantSlug}
                        tenantName={tenantName}
                        jobContext={jobContext}
                        viewport={viewport}
                        editMode={editMode}
                        selectedBlockId={selectedBlockId}
                        onSelect={onSelectBlock}
                        onUpdateContent={onUpdateContent}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              ) : (
                page.blocks.map((block) => (
                  <BlockRenderer
                    key={block.id}
                    block={block}
                    theme={theme}
                    jobs={jobs}
                    tenantSlug={tenantSlug}
                    tenantName={tenantName}
                    jobContext={jobContext}
                    viewport={viewport}
                  />
                ))
              )}
            </div>

            {theme.showFooter !== false && (
              <footer className="border-t px-6 py-8 text-center">
                {theme.footerText ? (
                  <p className="mx-auto max-w-xl text-sm opacity-70">{theme.footerText}</p>
                ) : null}
                {theme.footerShowPrivacy !== false && (
                  <p
                    className={`text-xs opacity-50 ${theme.footerText ? "mt-3" : ""}`}
                    style={{ color: theme.primaryColor }}
                  >
                    Privacy Policy
                  </p>
                )}
              </footer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
