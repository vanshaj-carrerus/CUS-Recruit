"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { BlockInspector } from "@/components/career-site/builder/block-inspector";
import { BlockPalette } from "@/components/career-site/builder/block-palette";
import { BuilderCanvas } from "@/components/career-site/builder/builder-canvas";
import { BuilderSelectionBar } from "@/components/career-site/builder/builder-selection-bar";
import { BuilderSidebar } from "@/components/career-site/builder/builder-sidebar";
import { BuilderToolbar } from "@/components/career-site/builder/builder-toolbar";
import { useSession } from "@/hooks/use-session";
import type {
  BlockType,
  CareerSite,
  CareerSiteBlock,
  CareerSitePage,
  CareerSiteTheme,
  PublishedJobSummary,
  ViewportMode,
} from "@/lib/career-site/types";
import {
  createBlock,
  duplicateBlockInTree,
  findBlockById,
  getBlockInsertParentId,
  getBlockLabel,
  insertBlockInTree,
  removeBlockFromTree,
  updateBlockInTree,
  countBlocksInTree,
} from "@/lib/career-site/utils";

export function CareerSiteBuilder() {
  const { user, tenant, hasPermission, loading } = useSession();
  const [site, setSite] = useState<CareerSite | null>(null);
  const [tenantSlug, setTenantSlug] = useState("");
  const [jobs, setJobs] = useState<PublishedJobSummary[]>([]);
  const [activePageId, setActivePageId] = useState<string>("");
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [mode, setMode] = useState<"design" | "preview">("design");
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);

  const loadSite = useCallback(async () => {
    setFetching(true);
    setError(null);

    const [siteResponse, jobsResponse] = await Promise.all([
      fetch("/api/career-site"),
      fetch("/api/jobs"),
    ]);

    const sitePayload = await siteResponse.json();
    const jobsPayload = await jobsResponse.json();

    if (!siteResponse.ok) {
      setError(sitePayload.message ?? "Failed to load career site.");
      setFetching(false);
      return;
    }

    const loadedSite = sitePayload.site as CareerSite;
    setSite(loadedSite);
    setTenantSlug(sitePayload.tenantSlug ?? tenant?.slug ?? "");
    setActivePageId(loadedSite.draft.pages[0]?.id ?? "");

    if (jobsResponse.ok) {
      setJobs(
        (jobsPayload.jobs ?? [])
          .filter((job: { status: string }) => job.status === "published")
          .map((job: PublishedJobSummary & { status: string }) => ({
            id: job.id,
            slug: job.slug,
            title: job.title,
            team: job.team,
            location: job.location,
            workType: job.workType,
          })),
      );
    }

    setFetching(false);
  }, [tenant?.slug]);

  useEffect(() => {
    if (!loading && user) {
      void loadSite();
    }
  }, [loading, user, loadSite]);

  const activePage = useMemo(
    () => site?.draft.pages.find((page) => page.id === activePageId) ?? null,
    [site, activePageId],
  );

  const selectedBlock = useMemo(() => {
    if (!activePage || !selectedBlockId) return null;
    return findBlockById(activePage.blocks, selectedBlockId);
  }, [activePage, selectedBlockId]);

  const insertTarget = useMemo(() => {
    if (!activePage || !selectedBlockId) return null;

    const parentId = getBlockInsertParentId(activePage.blocks, selectedBlockId);
    if (!parentId) return null;

    const container = findBlockById(activePage.blocks, parentId);
    if (!container) return null;

    return {
      label: getBlockLabel(container),
      containerType: container.type.replace("-", " "),
    };
  }, [activePage, selectedBlockId]);

  const updateDraft = (updater: (pages: CareerSitePage[], theme: CareerSiteTheme) => {
    pages: CareerSitePage[];
    theme: CareerSiteTheme;
  }) => {
    if (!site) return;
    const next = updater(site.draft.pages, site.draft.theme);
    setSite({
      ...site,
      hasUnpublishedChanges: true,
      draft: {
        ...site.draft,
        pages: next.pages,
        theme: next.theme,
        updatedAt: new Date().toISOString(),
      },
    });
  };

  const updateActivePageBlocks = (blocks: CareerSiteBlock[]) => {
    updateDraft((pages, theme) => ({
      theme,
      pages: pages.map((page) =>
        page.id === activePageId ? { ...page, blocks } : page,
      ),
    }));
  };

  const saveDraft = async () => {
    if (!site) return;
    setSaving(true);
    setError(null);

    const response = await fetch("/api/career-site", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ draft: site.draft }),
    });

    const payload = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(payload.message ?? "Failed to save.");
      setSuccessMessage(null);
      return;
    }

    setSite(payload.site);
    setError(null);
    setSuccessMessage("Draft saved successfully.");
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const publishSite = async () => {
    setPublishing(true);
    setError(null);

    await saveDraft();

    const response = await fetch("/api/career-site/publish", { method: "POST" });
    const payload = await response.json();
    setPublishing(false);

    if (!response.ok) {
      setError(payload.message ?? "Failed to publish.");
      setSuccessMessage(null);
      return;
    }

    setSite(payload.site);
    setError(null);
    setSuccessMessage("Career site published successfully.");
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const handleAddPage = async () => {
    const title = window.prompt("Page title");
    if (!title?.trim()) return;

    const response = await fetch("/api/career-site", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_page", pageTitle: title }),
    });

    const payload = await response.json();
    if (!response.ok) {
      setError(payload.message ?? "Failed to add page.");
      return;
    }

    setSite(payload.site);
    setActivePageId(payload.page.id);
  };

  const handleDeletePage = async (pageId: string) => {
    if (!window.confirm("Delete this page?")) return;

    const response = await fetch("/api/career-site", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_page", pageId }),
    });

    const payload = await response.json();
    if (!response.ok) {
      setError(payload.message ?? "Failed to delete page.");
      return;
    }

    setSite(payload.site);
    setActivePageId(payload.site.draft.pages[0]?.id ?? "");
  };

  const handleAddBlock = (type: BlockType) => {
    if (!activePage) return;
    const block = createBlock(type);
    const parentId = getBlockInsertParentId(activePage.blocks, selectedBlockId);
    const nextBlocks = insertBlockInTree(activePage.blocks, parentId, block);
    updateActivePageBlocks(nextBlocks);
    setSelectedBlockId(block.id);
  };

  const handleSelectBlock = (blockId: string | null) => {
    if (!blockId) {
      setSelectedBlockId(null);
      return;
    }

    if (!site) {
      setSelectedBlockId(blockId);
      return;
    }

    const owningPage = site.draft.pages.find((page) =>
      findBlockById(page.blocks, blockId),
    );

    if (owningPage) {
      setActivePageId(owningPage.id);
    }

    setSelectedBlockId(blockId);
  };

  const handleUpdateBlock = (blockId: string, patch: Partial<CareerSiteBlock>) => {
    if (!activePage) return;
    updateActivePageBlocks(
      updateBlockInTree(activePage.blocks, blockId, (block) => ({
        ...block,
        ...patch,
        content: { ...(block.content ?? {}), ...(patch.content ?? {}) },
        styles: { ...(block.styles ?? {}), ...(patch.styles ?? {}) },
      })),
    );
  };

  const handleDeleteBlock = (blockId?: string) => {
    const targetId = blockId ?? selectedBlockId;
    if (!activePage || !targetId) return;

    const block = findBlockById(activePage.blocks, targetId);
    if (!block) return;

    const nestedCount = block.children?.length ? countBlocksInTree(block.children) : 0;
    const label = getBlockLabel(block);
    const message =
      nestedCount > 0
        ? `Delete "${label}" and its ${nestedCount} nested block${nestedCount !== 1 ? "s" : ""}?`
        : `Delete "${label}"?`;

    if (!window.confirm(message)) return;

    updateActivePageBlocks(removeBlockFromTree(activePage.blocks, targetId));
    if (selectedBlockId === targetId) {
      setSelectedBlockId(null);
    }
  };

  const handleDuplicateBlock = (blockId?: string) => {
    const targetId = blockId ?? selectedBlockId;
    if (!activePage || !targetId) return;

    const { blocks, duplicatedId } = duplicateBlockInTree(activePage.blocks, targetId);
    if (!duplicatedId) return;

    updateActivePageBlocks(blocks);
    setSelectedBlockId(duplicatedId);
  };

  const handleUpdateContent = (blockId: string, content: Record<string, unknown>) => {
    handleUpdateBlock(blockId, { content });
  };

  const handleUploadImage = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/career-site/upload", {
      method: "POST",
      body: formData,
    });

    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message ?? "Upload failed.");
    }

    return payload.url as string;
  };

  if (loading || fetching) {
    return (
      <div className="flex h-full min-h-0 flex-col items-center justify-center gap-4 bg-[#0f1115] text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-primary" />
        <p className="text-sm text-white/50">Loading career site builder…</p>
      </div>
    );
  }

  if (!hasPermission("career_site.manage")) {
    return (
      <div className="flex h-full min-h-0 flex-col items-center justify-center gap-2 bg-[#0f1115] px-6 text-center text-white">
        <p className="text-base font-medium">Access restricted</p>
        <p className="max-w-sm text-sm text-white/50">
          You do not have permission to manage the career site.
        </p>
      </div>
    );
  }

  if (!site || !activePage || !tenant) {
    return (
      <div className="flex h-full min-h-0 flex-col items-center justify-center gap-2 bg-[#0f1115] px-6 text-center text-white">
        <p className="text-base font-medium text-red-300">Unable to load builder</p>
        <p className="max-w-sm text-sm text-white/50">{error ?? "Career site unavailable."}</p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#0f1115]">
      <BuilderToolbar
        viewport={viewport}
        onViewportChange={setViewport}
        mode={mode}
        onModeChange={setMode}
        saving={saving}
        publishing={publishing}
        hasUnpublishedChanges={site.hasUnpublishedChanges}
        status={site.status}
        tenantSlug={tenantSlug}
        activePageTitle={activePage.title}
        onSave={() => void saveDraft()}
        onPublish={() => void publishSite()}
      />

      {(error || successMessage) && (
        <div
          className={`flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2 text-sm ${
            error
              ? "border-red-500/30 bg-red-500/10 text-red-200"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          <span>{error ?? successMessage}</span>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setSuccessMessage(null);
            }}
            className="shrink-0 rounded p-1 opacity-60 transition hover:opacity-100"
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}

      {mode === "design" && selectedBlock && (
        <BuilderSelectionBar
          blockLabel={getBlockLabel(selectedBlock)}
          blockType={selectedBlock.type}
          childCount={selectedBlock.children?.length ? countBlocksInTree(selectedBlock.children) : 0}
          onDuplicate={() => handleDuplicateBlock()}
          onDelete={() => handleDeleteBlock()}
        />
      )}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <BuilderSidebar
          pages={site.draft.pages}
          activePageId={activePageId}
          selectedBlockId={selectedBlockId}
          onSelectPage={(pageId) => {
            setActivePageId(pageId);
            setSelectedBlockId(null);
          }}
          onSelectBlock={handleSelectBlock}
          onDuplicateBlock={handleDuplicateBlock}
          onDeleteBlock={handleDeleteBlock}
          onAddPage={() => void handleAddPage()}
          onDeletePage={(pageId) => void handleDeletePage(pageId)}
        />

        <BuilderCanvas
          page={activePage}
          pages={site.draft.pages}
          theme={site.draft.theme}
          jobs={jobs}
          tenantSlug={tenantSlug}
          tenantName={tenant.name}
          viewport={viewport}
          editMode={mode === "design"}
          selectedBlockId={selectedBlockId}
          onSelectBlock={handleSelectBlock}
          onReorderBlocks={updateActivePageBlocks}
          onUpdateContent={handleUpdateContent}
        />

        <aside className="flex min-h-0 w-80 shrink-0 flex-col overflow-hidden border-l border-white/10 bg-[#12151a] text-white">
          <div className="shrink-0 border-b border-white/10 px-4 py-3">
            <p className="text-sm font-semibold">
              {selectedBlockId ? "Block settings" : "Site theme"}
            </p>
            <p className="text-[11px] text-white/40">
              {selectedBlockId
                ? "Edit content, typography, and spacing"
                : "Global colors and typography"}
            </p>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="career-site-builder-scroll min-h-0 flex-1 overflow-y-auto">
              <BlockInspector
                key={selectedBlockId ?? "theme"}
                blocks={activePage.blocks}
                selectedBlockId={selectedBlockId}
                theme={site.draft.theme}
                onUpdateBlock={handleUpdateBlock}
                onUpdateTheme={(theme) =>
                  updateDraft((pages) => ({ pages, theme }))
                }
                onDeleteBlock={(blockId) => handleDeleteBlock(blockId)}
                onDuplicateBlock={(blockId) => handleDuplicateBlock(blockId)}
                onUploadImage={handleUploadImage}
              />
            </div>
            {mode === "design" && (
              <BlockPalette onAddBlock={handleAddBlock} insertTarget={insertTarget} />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
