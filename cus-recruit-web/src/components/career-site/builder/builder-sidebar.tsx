"use client";

import { useMemo, useState } from "react";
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
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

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

function isNavPage(page: CareerSitePage) {
  return page.pageType !== "job";
}

function PageRowContent({
  page,
  active,
}: {
  page: CareerSitePage;
  active: boolean;
}) {
  const blockCount = countBlocksInTree(page.blocks);
  const isJobTemplate = page.pageType === "job";

  return (
    <>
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
    </>
  );
}

function SortablePageRow({
  page,
  active,
  onSelectPage,
  onDeletePage,
}: {
  page: CareerSitePage;
  active: boolean;
  onSelectPage: (pageId: string) => void;
  onDeletePage: (pageId: string) => void;
}) {
  const canDelete = page.pageType === "custom";
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.65 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group mx-2 mb-0.5 flex items-center gap-1.5 rounded-xl px-1.5 py-2 transition ${
        active
          ? "bg-primary/90 text-white shadow-sm shadow-primary/20"
          : "text-white/70 hover:bg-white/6"
      }`}
    >
      <button
        type="button"
        className={`flex h-7 w-5 shrink-0 cursor-grab items-center justify-center rounded-md text-xs transition active:cursor-grabbing ${
          active
            ? "text-white/70 hover:bg-white/15 hover:text-white"
            : "text-white/25 hover:bg-white/8 hover:text-white/60"
        }`}
        aria-label={`Drag to reorder ${page.title}`}
        title="Drag to reorder"
        {...attributes}
        {...listeners}
      >
        <svg width="10" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <circle cx="9" cy="6" r="1.5" />
          <circle cx="15" cy="6" r="1.5" />
          <circle cx="9" cy="12" r="1.5" />
          <circle cx="15" cy="12" r="1.5" />
          <circle cx="9" cy="18" r="1.5" />
          <circle cx="15" cy="18" r="1.5" />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => onSelectPage(page.id)}
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
      >
        <PageRowContent page={page} active={active} />
      </button>

      {canDelete && (
        <button
          type="button"
          onClick={() => onDeletePage(page.id)}
          className={`shrink-0 rounded p-1 text-xs transition ${
            active
              ? "text-white/70 hover:bg-white/20 hover:text-white"
              : "text-white/0 group-hover:text-red-400 hover:bg-red-500/10! hover:text-red-300!"
          }`}
          aria-label={`Delete ${page.title}`}
          title="Delete page"
        >
          ×
        </button>
      )}
    </div>
  );
}

function TemplatePageRow({
  page,
  active,
  onSelectPage,
}: {
  page: CareerSitePage;
  active: boolean;
  onSelectPage: (pageId: string) => void;
}) {
  return (
    <div
      className={`mx-2 mb-0.5 flex items-center gap-1.5 rounded-xl px-1.5 py-2 transition ${
        active
          ? "bg-primary/90 text-white shadow-sm shadow-primary/20"
          : "text-white/70 hover:bg-white/6"
      }`}
    >
      <span
        className="flex h-7 w-5 shrink-0 items-center justify-center text-white/25"
        title="Pinned template"
        aria-hidden
      >
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 118 0v3" />
        </svg>
      </span>
      <button
        type="button"
        onClick={() => onSelectPage(page.id)}
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
      >
        <PageRowContent page={page} active={active} />
      </button>
    </div>
  );
}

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
  onReorderPages,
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
  onReorderPages: (pages: CareerSitePage[]) => void;
}) {
  const [tab, setTab] = useState<SidebarTab>("pages");

  const { navPages, templatePages } = useMemo(() => {
    const sorted = [...pages].sort((a, b) => a.order - b.order);
    return {
      navPages: sorted.filter(isNavPage),
      templatePages: sorted.filter((page) => !isNavPage(page)),
    };
  }, [pages]);

  const sortableIds = useMemo(() => navPages.map((page) => page.id), [navPages]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = navPages.findIndex((page) => page.id === active.id);
    const newIndex = navPages.findIndex((page) => page.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    // Nav order drives the live header. Keep job templates pinned after.
    const reorderedNav = arrayMove(navPages, oldIndex, newIndex);
    const nextPages = [...reorderedNav, ...templatePages].map((page, index) => ({
      ...page,
      order: index,
    }));
    onReorderPages(nextPages);
  };

  return (
    <aside className="flex min-h-0 w-72 shrink-0 flex-col overflow-hidden rounded-2xl border border-white/6 bg-[#12151a]/90 text-white shadow-[0_8px_30px_-18px_rgba(0,0,0,0.5)] backdrop-blur-sm">
      <div className="shrink-0 border-b border-white/6 p-3">
        <div className="mb-3 flex rounded-full bg-black/35 p-0.5">
          <button
            type="button"
            onClick={() => setTab("pages")}
            className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              tab === "pages"
                ? "bg-white/14 text-white shadow-sm"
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
                ? "bg-white/14 text-white shadow-sm"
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
                {navPages.length} in nav
                {templatePages.length > 0
                  ? ` · ${templatePages.length} template${templatePages.length !== 1 ? "s" : ""}`
                  : ""}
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
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
                {navPages.map((page) => (
                  <SortablePageRow
                    key={page.id}
                    page={page}
                    active={page.id === activePageId}
                    onSelectPage={onSelectPage}
                    onDeletePage={onDeletePage}
                  />
                ))}
              </SortableContext>
            </DndContext>

            {templatePages.length > 0 ? (
              <div className="mt-3 border-t border-white/6 pt-3">
                <p className="mb-1.5 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/30">
                  Templates
                </p>
                <p className="mb-2 px-4 text-[10px] leading-relaxed text-white/30">
                  Not shown in site navigation.
                </p>
                {templatePages.map((page) => (
                  <TemplatePageRow
                    key={page.id}
                    page={page}
                    active={page.id === activePageId}
                    onSelectPage={onSelectPage}
                  />
                ))}
              </div>
            ) : null}
          </div>

          <div className="shrink-0 border-t border-white/6 p-3">
            <div className="rounded-xl border border-white/6 bg-white/3 p-3">
              <p className="text-xs font-semibold text-white/70">Tip</p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/40">
                Drag pages to match the header nav order. Save & publish to update the live site.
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
