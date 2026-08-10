"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { AddBlockModal } from "@/components/career-site/builder/add-block-modal";
import { AddPageModal } from "@/components/career-site/builder/add-page-modal";
import { BlockInspector } from "@/components/career-site/builder/block-inspector";
import { BlockPalette } from "@/components/career-site/builder/block-palette";
import { BuilderCanvas } from "@/components/career-site/builder/builder-canvas";
import { BuilderSelectionBar } from "@/components/career-site/builder/builder-selection-bar";
import { BuilderSidebar } from "@/components/career-site/builder/builder-sidebar";
import { BuilderToolbar } from "@/components/career-site/builder/builder-toolbar";
import { useSession } from "@/hooks/use-session";
import type {
  CareerJobContext,
  CareerSite,
  CareerSiteBlock,
  CareerSitePage,
  CareerSiteTheme,
  PublishedJobSummary,
  ViewportMode,
} from "@/lib/career-site/types";
import { SAMPLE_CAREER_JOB } from "@/lib/career-site/types";
import type { PageTemplateId } from "@/lib/career-site/templates";
import {
  duplicateBlockInTree,
  findBlockById,
  getBlockInsertParentId,
  getBlockLabel,
  insertBlockInTree,
  removeBlockFromTree,
  updateBlockInTree,
  countBlocksInTree,
} from "@/lib/career-site/utils";

type PreviewJob = PublishedJobSummary & {
  description?: string;
  salaryRange?: string;
  employmentType?: string;
  recruiter?: string;
  requirementTags?: string[];
};

type DraftSnapshot = {
  pages: CareerSitePage[];
  theme: CareerSiteTheme;
};

const HISTORY_LIMIT = 50;
const HISTORY_COALESCE_MS = 450;

function cloneDraftSnapshot(pages: CareerSitePage[], theme: CareerSiteTheme): DraftSnapshot {
  return {
    pages: structuredClone(pages),
    theme: structuredClone(theme),
  };
}

export function CareerSiteBuilder() {
  const router = useRouter();
  const { user, tenant, hasPermission, loading } = useSession();
  const canManageCareer = hasPermission("career_site.manage");
  const [site, setSite] = useState<CareerSite | null>(null);
  const [tenantSlug, setTenantSlug] = useState("");
  const [jobs, setJobs] = useState<PreviewJob[]>([]);
  const [activePageId, setActivePageId] = useState<string>("");
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [mode, setMode] = useState<"design" | "preview">("design");
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [addPageOpen, setAddPageOpen] = useState(false);
  const [addBlockOpen, setAddBlockOpen] = useState(false);
  const [addingPage, setAddingPage] = useState(false);

  const pastRef = useRef<DraftSnapshot[]>([]);
  const futureRef = useRef<DraftSnapshot[]>([]);
  const lastHistoryPushAtRef = useRef(0);
  const siteRef = useRef<CareerSite | null>(null);

  useEffect(() => {
    siteRef.current = site;
  }, [site]);

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(pastRef.current.length > 0);
    setCanRedo(futureRef.current.length > 0);
  }, []);

  const clearHistory = useCallback(() => {
    pastRef.current = [];
    futureRef.current = [];
    lastHistoryPushAtRef.current = 0;
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  const pushHistorySnapshot = useCallback(
    (snapshot: DraftSnapshot) => {
      const now = Date.now();
      if (now - lastHistoryPushAtRef.current < HISTORY_COALESCE_MS) {
        return;
      }
      lastHistoryPushAtRef.current = now;
      pastRef.current = [...pastRef.current.slice(-(HISTORY_LIMIT - 1)), snapshot];
      futureRef.current = [];
      syncHistoryFlags();
    },
    [syncHistoryFlags],
  );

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
    pastRef.current = [];
    futureRef.current = [];
    lastHistoryPushAtRef.current = 0;
    setCanUndo(false);
    setCanRedo(false);

    if (jobsResponse.ok) {
      setJobs(
        (jobsPayload.jobs ?? [])
          .filter((job: { status: string }) => job.status === "published")
          .map(
            (job: PreviewJob & { status: string }) => ({
              id: job.id,
              slug: job.slug,
              title: job.title,
              team: job.team,
              location: job.location,
              workType: job.workType,
              description: job.description,
              salaryRange: job.salaryRange,
              employmentType: job.employmentType,
              recruiter: job.recruiter,
              requirementTags: job.requirementTags,
            }),
          ),
      );
    }

    setFetching(false);
  }, [tenant?.slug]);

  useEffect(() => {
    if (loading) return;
    if (!canManageCareer) {
      router.replace("/dashboard");
      return;
    }
    if (user) {
      void loadSite();
    }
  }, [loading, user, canManageCareer, loadSite, router]);

  const activePage = useMemo(
    () => site?.draft.pages.find((page) => page.id === activePageId) ?? null,
    [site, activePageId],
  );

  const previewJobContext = useMemo<CareerJobContext>(() => {
    const sample = jobs[0];
    if (!sample) return SAMPLE_CAREER_JOB;
    return {
      id: sample.id,
      slug: sample.slug,
      title: sample.title,
      description:
        sample.description || SAMPLE_CAREER_JOB.description,
      salaryRange: sample.salaryRange || SAMPLE_CAREER_JOB.salaryRange,
      location: sample.location || SAMPLE_CAREER_JOB.location,
      team: sample.team || SAMPLE_CAREER_JOB.team,
      workType: sample.workType || SAMPLE_CAREER_JOB.workType,
      employmentType:
        sample.employmentType || SAMPLE_CAREER_JOB.employmentType,
      recruiter: sample.recruiter || SAMPLE_CAREER_JOB.recruiter,
      requirementTags:
        sample.requirementTags?.length
          ? sample.requirementTags
          : SAMPLE_CAREER_JOB.requirementTags,
    };
  }, [jobs]);

  const jobContextForPage =
    activePage?.pageType === "job" ? previewJobContext : null;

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

  const updateDraft = (
    updater: (pages: CareerSitePage[], theme: CareerSiteTheme) => {
      pages: CareerSitePage[];
      theme: CareerSiteTheme;
    },
    options?: { recordHistory?: boolean },
  ) => {
    if (!site) return;
    const recordHistory = options?.recordHistory !== false;
    if (recordHistory) {
      pushHistorySnapshot(cloneDraftSnapshot(site.draft.pages, site.draft.theme));
    }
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

  const applyDraftSnapshot = useCallback((snapshot: DraftSnapshot) => {
    setSite((current) => {
      if (!current) return current;
      return {
        ...current,
        hasUnpublishedChanges: true,
        draft: {
          ...current.draft,
          pages: snapshot.pages,
          theme: snapshot.theme,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  const undo = useCallback(() => {
    const current = siteRef.current;
    if (!current || pastRef.current.length === 0) return;
    const previous = pastRef.current[pastRef.current.length - 1];
    pastRef.current = pastRef.current.slice(0, -1);
    futureRef.current = [
      ...futureRef.current,
      cloneDraftSnapshot(current.draft.pages, current.draft.theme),
    ].slice(-HISTORY_LIMIT);
    lastHistoryPushAtRef.current = 0;
    applyDraftSnapshot(previous);
    syncHistoryFlags();
  }, [applyDraftSnapshot, syncHistoryFlags]);

  const redo = useCallback(() => {
    const current = siteRef.current;
    if (!current || futureRef.current.length === 0) return;
    const next = futureRef.current[futureRef.current.length - 1];
    futureRef.current = futureRef.current.slice(0, -1);
    pastRef.current = [
      ...pastRef.current,
      cloneDraftSnapshot(current.draft.pages, current.draft.theme),
    ].slice(-HISTORY_LIMIT);
    lastHistoryPushAtRef.current = 0;
    applyDraftSnapshot(next);
    syncHistoryFlags();
  }, [applyDraftSnapshot, syncHistoryFlags]);

  const updateActivePageBlocks = (blocks: CareerSiteBlock[]) => {
    updateDraft((pages, theme) => ({
      theme,
      pages: pages.map((page) =>
        page.id === activePageId ? { ...page, blocks } : page,
      ),
    }));
  };

  const handleReorderPages = (nextPages: CareerSitePage[]) => {
    updateDraft((_pages, theme) => ({
      theme,
      pages: nextPages,
    }));
  };

  const saveDraft = useCallback(async () => {
    const current = siteRef.current;
    if (!current) return;
    setSaving(true);
    setError(null);

    const response = await fetch("/api/career-site", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ draft: current.draft }),
    });

    const payload = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(payload.message ?? "Failed to save.");
      setSuccessMessage(null);
      return;
    }

    setSite(payload.site);
    clearHistory();
    setError(null);
    setSuccessMessage("Draft saved successfully.");
    setTimeout(() => setSuccessMessage(null), 3000);
  }, [clearHistory]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const meta = event.ctrlKey || event.metaKey;
      if (!meta) return;

      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      const inField =
        target?.isContentEditable ||
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT";

      const key = event.key.toLowerCase();

      if (key === "s") {
        event.preventDefault();
        void saveDraft();
        return;
      }

      // Let native undo/redo work while typing in fields / contentEditable.
      if (inField && (key === "z" || key === "y")) return;

      if (key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
        return;
      }

      if (key === "y" || (key === "z" && event.shiftKey)) {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [redo, saveDraft, undo]);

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

  const handleAddPage = async (input: {
    templateId: PageTemplateId;
    title: string;
  }) => {
    setAddingPage(true);
    setError(null);

    try {
      const response = await fetch("/api/career-site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_page",
          pageTitle: input.title,
          pageTemplate: input.templateId,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.message ?? "Failed to add page.");
        return;
      }

      setSite(payload.site);
      setActivePageId(payload.page.id);
      setSelectedBlockId(null);
      setAddPageOpen(false);
      setSuccessMessage(
        payload.alreadyExists ? "Opened existing page." : "Page added.",
      );
      setTimeout(() => setSuccessMessage(null), 2500);
    } finally {
      setAddingPage(false);
    }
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

  const handleAddBlocks = (blocks: CareerSiteBlock[]) => {
    if (!activePage || blocks.length === 0) return;

    let nextBlocks = activePage.blocks;
    const parentId = getBlockInsertParentId(activePage.blocks, selectedBlockId);
    let lastId: string | null = null;

    for (const block of blocks) {
      nextBlocks = insertBlockInTree(nextBlocks, parentId, block);
      lastId = block.id;
    }

    updateActivePageBlocks(nextBlocks);
    if (lastId) setSelectedBlockId(lastId);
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
        content:
          patch.content !== undefined
            ? { ...(block.content ?? {}), ...patch.content }
            : block.content,
        contentByViewport:
          patch.contentByViewport !== undefined
            ? {
                tablet:
                  patch.contentByViewport.tablet !== undefined
                    ? patch.contentByViewport.tablet
                    : block.contentByViewport?.tablet,
                mobile:
                  patch.contentByViewport.mobile !== undefined
                    ? patch.contentByViewport.mobile
                    : block.contentByViewport?.mobile,
              }
            : block.contentByViewport,
        styles:
          patch.styles !== undefined
            ? { ...(block.styles ?? {}), ...patch.styles }
            : block.styles,
        stylesByViewport:
          patch.stylesByViewport !== undefined
            ? {
                tablet:
                  patch.stylesByViewport.tablet !== undefined
                    ? patch.stylesByViewport.tablet
                    : block.stylesByViewport?.tablet,
                mobile:
                  patch.stylesByViewport.mobile !== undefined
                    ? patch.stylesByViewport.mobile
                    : block.stylesByViewport?.mobile,
              }
            : block.stylesByViewport,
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

  if (loading || !canManageCareer || fetching) {
    return (
      <div className="flex h-full min-h-0 flex-col items-center justify-center gap-4 bg-[#0b0d11] text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-primary" />
        <p className="text-sm text-white/50">Loading career site builder…</p>
      </div>
    );
  }

  if (!site || !activePage || !tenant) {
    return (
      <div className="flex h-full min-h-0 flex-col items-center justify-center gap-2 bg-[#0b0d11] px-6 text-center text-white">
        <p className="text-base font-medium text-red-300">Unable to load builder</p>
        <p className="max-w-sm text-sm text-white/50">{error ?? "Career site unavailable."}</p>
      </div>
    );
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden bg-[#0b0d11]">
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(59,130,246,0.08), transparent 55%), radial-gradient(ellipse 40% 30% at 90% 20%, rgba(255,255,255,0.03), transparent)",
        }}
      />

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
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onSave={() => void saveDraft()}
        onPublish={() => void publishSite()}
      />

      {(error || successMessage) && (
        <div className="pointer-events-none absolute right-6 top-6 z-40 flex justify-end">
          <div
            className={`pointer-events-auto flex max-w-sm items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-[0_12px_40px_-12px_rgba(0,0,0,0.65)] backdrop-blur-xl ${
              error
                ? "border-red-500/35 bg-red-950/90 text-red-100"
                : "border-emerald-500/35 bg-emerald-950/90 text-emerald-100"
            }`}
          >
            <span className="min-w-0">{error ?? successMessage}</span>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSuccessMessage(null);
              }}
              className="shrink-0 rounded-full p-1 opacity-60 transition hover:bg-white/10 hover:opacity-100"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="relative z-0 flex min-h-0 flex-1 gap-3 overflow-hidden p-3 pt-3 sm:p-4 sm:pt-3">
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
          onAddPage={() => setAddPageOpen(true)}
          onDeletePage={(pageId) => void handleDeletePage(pageId)}
          onReorderPages={handleReorderPages}
        />

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#101319]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
          {mode === "design" && selectedBlock && (
            <BuilderSelectionBar
              blockLabel={getBlockLabel(selectedBlock)}
              blockType={selectedBlock.type}
              childCount={
                selectedBlock.children?.length
                  ? countBlocksInTree(selectedBlock.children)
                  : 0
              }
              onDuplicate={() => handleDuplicateBlock()}
              onDelete={() => handleDeleteBlock()}
            />
          )}

          <BuilderCanvas
            page={activePage}
            pages={site.draft.pages}
            theme={site.draft.theme}
            jobs={jobs}
            tenantSlug={tenantSlug}
            tenantName={tenant.name}
            tenantLogoUrl={tenant.logoUrl}
            jobContext={jobContextForPage}
            viewport={viewport}
            editMode={mode === "design"}
            selectedBlockId={selectedBlockId}
            onSelectBlock={handleSelectBlock}
            onReorderBlocks={updateActivePageBlocks}
            onUpdateContent={handleUpdateContent}
          />
        </div>

        <aside className="flex min-h-0 w-80 shrink-0 flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#12151a]/90 text-white shadow-[0_8px_30px_-18px_rgba(0,0,0,0.5)] backdrop-blur-sm">
          <div className="shrink-0 border-b border-white/[0.06] px-4 py-3.5">
            <p className="text-sm font-semibold tracking-tight">
              {selectedBlockId ? "Block settings" : "Site theme"}
            </p>
            <p className="mt-0.5 text-[11px] text-white/40">
              {selectedBlockId
                ? "Content, typography, and spacing"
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
                viewport={viewport}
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
              <BlockPalette
                onOpenLibrary={() => setAddBlockOpen(true)}
                insertTarget={insertTarget}
              />
            )}
          </div>
        </aside>
      </div>

      <AddPageModal
        open={addPageOpen}
        onClose={() => setAddPageOpen(false)}
        pages={site.draft.pages}
        submitting={addingPage}
        onSubmit={handleAddPage}
        onOpenExisting={(pageId) => {
          setActivePageId(pageId);
          setSelectedBlockId(null);
        }}
      />

      <AddBlockModal
        open={addBlockOpen}
        onClose={() => setAddBlockOpen(false)}
        showJobBlocks={activePage.pageType === "job"}
        insertHint={insertTarget?.label ?? null}
        onAddBlocks={handleAddBlocks}
      />
    </div>
  );
}
