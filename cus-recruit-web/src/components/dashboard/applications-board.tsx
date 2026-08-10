"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { PIPELINE_STAGES, type PipelineStage } from "@/lib/stages";
import { useCandidatesLiveSync } from "@/lib/extension-sync";
import type { Job, JobPipeline, PipelineCandidate } from "@/lib/types";
import {
  AddCandidateModal,
  type AddCandidateFormData,
} from "@/components/dashboard/add-candidate-modal";
import { PageHeader } from "@/components/ui/page-header";
import { useSession } from "@/hooks/use-session";
import { redirectIfDeactivated } from "@/lib/api-auth";
import {
  ApplicationsListToolbar,
  ApplicationsListView,
  type ApplicationRow,
  type SortKey,
} from "@/components/dashboard/applications-list-view";
import { btnPrimary } from "@/lib/ui";

type DragItemData = {
  jobId: string;
  stage: PipelineStage;
  candidate: PipelineCandidate;
};

function dragId(jobId: string, stage: PipelineStage, candidateId: string) {
  return `${jobId}::${stage}::${candidateId}`;
}

function dropId(jobId: string, stage: PipelineStage) {
  return `${jobId}::${stage}`;
}

function parseDropId(id: string): { jobId: string; stage: PipelineStage } | null {
  const parts = id.split("::");
  if (parts.length !== 2) return null;
  const [jobId, stage] = parts;
  if (!PIPELINE_STAGES.some((item) => item.key === stage)) return null;
  return { jobId, stage: stage as PipelineStage };
}

function parseDragId(id: string): {
  jobId: string;
  stage: PipelineStage;
  candidateId: string;
} | null {
  const parts = id.split("::");
  if (parts.length !== 3) return null;
  const [jobId, stage, candidateId] = parts;
  if (!PIPELINE_STAGES.some((item) => item.key === stage)) return null;
  return { jobId, stage: stage as PipelineStage, candidateId };
}

function resolveDropTarget(id: string): { jobId: string; stage: PipelineStage } | null {
  const column = parseDropId(id);
  if (column) return column;

  const card = parseDragId(id);
  if (card) return { jobId: card.jobId, stage: card.stage };
  return null;
}

const collisionDetection: CollisionDetection = (args) => {
  // Exclude the active card so it cannot block droppable columns underneath.
  const filterActive = <T extends { id: string | number }>(collisions: T[]) =>
    collisions.filter((collision) => collision.id !== args.active.id);

  const pointerCollisions = filterActive(pointerWithin(args));
  if (pointerCollisions.length > 0) return pointerCollisions;
  return filterActive(rectIntersection(args));
};

function reorderInStage(
  pipelines: JobPipeline[],
  jobId: string,
  stage: PipelineStage,
  fromIndex: number,
  toIndex: number,
): JobPipeline[] {
  return pipelines.map((job) => {
    if (job.id !== jobId) return job;
    return {
      ...job,
      candidates: {
        ...job.candidates,
        [stage]: arrayMove(job.candidates[stage], fromIndex, toIndex),
      },
    };
  });
}

function moveCandidateToStage(
  pipelines: JobPipeline[],
  jobId: string,
  candidateId: string,
  fromStage: PipelineStage,
  toStage: PipelineStage,
  toIndex?: number,
): JobPipeline[] {
  if (fromStage === toStage) return pipelines;

  return pipelines.map((job) => {
    if (job.id !== jobId) return job;

    const candidate = job.candidates[fromStage].find((item) => item.id === candidateId);
    if (!candidate) return job;

    const fromList = job.candidates[fromStage].filter((item) => item.id !== candidateId);
    const toList = [...job.candidates[toStage]];
    const index =
      toIndex !== undefined && toIndex >= 0
        ? Math.min(toIndex, toList.length)
        : toList.length;

    toList.splice(index, 0, { ...candidate, status: toStage });

    return {
      ...job,
      candidates: {
        ...job.candidates,
        [fromStage]: fromList,
        [toStage]: toList,
      },
    };
  });
}

function MoveIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
    </svg>
  );
}

function DropLandingSlot({
  stageLabel,
  emphasized,
}: {
  stageLabel: string;
  emphasized?: boolean;
}) {
  return (
    <div
      className={`animate-fade-up rounded-lg border-2 border-dashed px-3 py-5 text-center transition ${
        emphasized
          ? "border-primary/60 bg-secondary ring-2 ring-primary/20"
          : "border-primary/35 bg-secondary/50"
      }`}
    >
      <p className="text-xs font-semibold text-primary">
        {emphasized ? "Release here" : "Drop here"}
      </p>
      <p className="mt-0.5 text-[10px] text-primary/60">Move to {stageLabel}</p>
    </div>
  );
}

function DragSourcePlaceholder() {
  return (
    <div
      className="col-start-1 row-start-1 min-h-[72px] rounded-lg border border-dashed border-primary/25 bg-muted/40"
      aria-hidden
    />
  );
}

function CandidateCardContent({
  candidate,
  moveHandle,
  isDragging,
  href,
}: {
  candidate: PipelineCandidate;
  moveHandle?: React.ReactNode;
  isDragging?: boolean;
  href?: string;
}) {
  const className = `relative box-border block w-full rounded-lg border border-border bg-surface p-3 text-left ${
    isDragging
      ? "cursor-grabbing border-primary/30 shadow-[0_12px_28px_-10px_rgba(var(--primary-shadow),0.22)]"
      : "cursor-pointer transition hover:border-primary/25 hover:shadow-[0_4px_16px_-6px_rgba(var(--shadow-color),0.12)]"
  }`;

  return (
    <article className={className}>
      {href && !isDragging && (
        <Link
          href={href}
          aria-label={`View ${candidate.name}`}
          className="absolute inset-0 z-1 rounded-lg"
        />
      )}
      <div className="flex items-start justify-between gap-2">
        <span
          className={`grid h-8 w-8 shrink-0 place-content-center rounded-full text-xs font-bold ${candidate.avatarColor}`}
        >
          {candidate.initials}
        </span>
        <div className="flex items-start gap-1.5">
          {candidate.matchScore != null ? (
            <span
              className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-primary"
              title="Match score"
            >
              {candidate.matchScore}%
            </span>
          ) : null}
          <span className="text-[10px] font-medium text-foreground/40">
            {candidate.appliedAgo}
          </span>
          {moveHandle && (
            <span className="relative z-2 inline-flex">{moveHandle}</span>
          )}
        </div>
      </div>

      <p className="mt-2 text-sm font-semibold text-foreground">{candidate.name}</p>
      <p className="mt-1 truncate text-xs text-foreground/50">{candidate.email}</p>
      {candidate.phone && (
        <p className="mt-0.5 truncate text-xs text-foreground/40">{candidate.phone}</p>
      )}
      <div className="mt-2 flex flex-wrap gap-1">
        {candidate.yearsExperience != null && (
          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground/55">
            {candidate.yearsExperience}y exp
          </span>
        )}
        {candidate.education && (
          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground/55">
            {candidate.education}
          </span>
        )}
        {candidate.resumeUrl && (
          <a
            href={candidate.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="relative z-2 rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-primary hover:underline"
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
          >
            CV
          </a>
        )}
      </div>
    </article>
  );
}

function SortableCandidateCard({
  jobId,
  stage,
  candidate,
}: {
  jobId: string;
  stage: PipelineStage;
  candidate: PipelineCandidate;
}) {
  const id = dragId(jobId, stage, candidate.id);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    data: { jobId, stage, candidate } satisfies DragItemData,
  });

  const style = {
    transform: isDragging ? undefined : CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div className="grid">
      {isDragging && <DragSourcePlaceholder />}
      <div
        ref={setNodeRef}
        style={style}
        className={`col-start-1 row-start-1 touch-none ${
          isDragging ? "pointer-events-none opacity-0" : ""
        }`}
      >
        <CandidateCardContent
          candidate={candidate}
          href={`/dashboard/candidates/${candidate.id}?from=applications`}
          moveHandle={
            <button
              type="button"
              aria-label={`Move ${candidate.name}`}
              className="grid h-7 w-7 shrink-0 place-content-center rounded-md cursor-grab text-foreground/35 transition hover:bg-muted hover:text-primary"
              onClick={(event) => event.preventDefault()}
              {...listeners}
              {...attributes}
            >
              <MoveIcon />
            </button>
          }
        />
      </div>
    </div>
  );
}

function StageColumn({
  jobId,
  stage,
  label,
  candidates,
  isAvailableDrop,
  isDropTarget,
}: {
  jobId: string;
  stage: PipelineStage;
  label: string;
  candidates: PipelineCandidate[];
  isAvailableDrop: boolean;
  isDropTarget: boolean;
}) {
  const id = dropId(jobId, stage);
  const { setNodeRef } = useDroppable({ id, data: { jobId, stage } });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[160px] border-r border-border/60 p-3 transition last:border-r-0 ${
        isDropTarget
          ? "bg-secondary/50 ring-2 ring-inset ring-primary/20"
          : isAvailableDrop
            ? "bg-secondary/20"
            : ""
      }`}
    >
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
        {label}
        <span className="ml-1.5 text-foreground/30">({candidates.length})</span>
      </p>
      <SortableContext
        items={candidates.map((item) => dragId(jobId, stage, item.id))}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {candidates.map((item) => (
            <SortableCandidateCard
              key={item.id}
              jobId={jobId}
              stage={stage}
              candidate={item}
            />
          ))}

          {isAvailableDrop && (
            <DropLandingSlot stageLabel={label} emphasized={isDropTarget} />
          )}

          {!isAvailableDrop && candidates.length === 0 && (
            <div className="rounded-lg border border-dashed border-border/80 py-8 text-center text-[11px] text-foreground/30">
              Empty
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

function JobRow({
  pipeline,
  collapsed,
  onToggle,
  hideEmpty,
  activeDrag,
  overTarget,
}: {
  pipeline: JobPipeline;
  collapsed: boolean;
  onToggle: () => void;
  hideEmpty: boolean;
  activeDrag: DragItemData | null;
  overTarget: { jobId: string; stage: PipelineStage } | null;
}) {
  const stageCounts = PIPELINE_STAGES.map((stage) => ({
    ...stage,
    count: pipeline.candidates[stage.key].length,
  }));

  const totalCandidates = stageCounts.reduce((sum, stage) => sum + stage.count, 0);
  const visibleStages = hideEmpty
    ? PIPELINE_STAGES.filter((stage) => pipeline.candidates[stage.key].length > 0)
    : PIPELINE_STAGES;

  return (
    <div className="border-b border-border last:border-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-4 px-5 py-3.5 text-left transition hover:bg-muted/50"
      >
        <svg
          className={`h-4 w-4 shrink-0 text-foreground/35 transition-transform ${collapsed ? "" : "rotate-90"}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>

        <span
          className={`grid h-8 w-8 shrink-0 place-content-center rounded-lg text-sm font-bold ${pipeline.color}`}
        >
          {pipeline.initials}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-foreground">{pipeline.title}</p>
          <p className="text-xs text-foreground/45">{pipeline.team}</p>
        </div>

        <div className="hidden items-center gap-1.5 sm:flex">
          {stageCounts.map((stage) => (
            <span
              key={stage.key}
              title={stage.label}
              className={`grid h-7 w-7 place-content-center rounded-full text-[11px] font-semibold ${stage.color}`}
            >
              {stage.count}
            </span>
          ))}
        </div>

        <span className="text-xs font-medium text-foreground/40">
          {totalCandidates} candidates
        </span>
      </button>

      {!collapsed && (
        <div
          className={`grid gap-0 border-t border-border bg-muted/30 ${
            activeDrag?.jobId === pipeline.id ? "overflow-visible" : ""
          }`}
          style={{ gridTemplateColumns: `repeat(${visibleStages.length}, minmax(0, 1fr))` }}
        >
          {visibleStages.map((stage) => (
            <StageColumn
              key={stage.key}
              jobId={pipeline.id}
              stage={stage.key}
              label={stage.label}
              candidates={pipeline.candidates[stage.key]}
              isAvailableDrop={
                activeDrag?.jobId === pipeline.id && activeDrag.stage !== stage.key
              }
              isDropTarget={
                activeDrag?.jobId === pipeline.id &&
                overTarget?.jobId === pipeline.id &&
                overTarget.stage === stage.key &&
                activeDrag.stage !== stage.key
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function ApplicationsBoard() {
  const router = useRouter();
  const { hasPermission } = useSession();
  const [pipelines, setPipelines] = useState<JobPipeline[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<"board" | "list">("board");
  const [listSearch, setListSearch] = useState("");
  const [listStageFilter, setListStageFilter] = useState<PipelineStage | "all">("all");
  const [listJobFilter, setListJobFilter] = useState("all");
  const [listSort, setListSort] = useState<SortKey>("newest");
  const [hideEmpty, setHideEmpty] = useState(false);
  const [collapsedJobs, setCollapsedJobs] = useState<Set<string>>(new Set());
  const [activeDrag, setActiveDrag] = useState<DragItemData | null>(null);
  const [dragWidth, setDragWidth] = useState<number | null>(null);
  const [overTarget, setOverTarget] = useState<{ jobId: string; stage: PipelineStage } | null>(
    null,
  );
  const [addOpen, setAddOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ApplicationRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const canManageApplications = hasPermission("applications.manage");

  const loadPipelines = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setIsLoading(true);
    try {
      const response = await fetch("/api/candidates");
      const data = (await response.json()) as {
        pipelines?: JobPipeline[];
        jobs?: Job[];
        message?: string;
      };

      if (!response.ok) {
        if (redirectIfDeactivated(response, data, router.replace)) {
          return;
        }

        throw new Error(data.message ?? "Failed to load applications.");
      }

      setPipelines(data.pipelines ?? []);
      setJobs(data.jobs ?? []);
    } catch {
      if (!opts?.silent) setPipelines([]);
    } finally {
      if (!opts?.silent) setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadPipelines();
  }, [loadPipelines]);

  useCandidatesLiveSync(() => {
    void loadPipelines({ silent: true });
  });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleAddCandidate = async (data: AddCandidateFormData) => {
    setIsAdding(true);

    try {
      const response = await fetch("/api/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to add candidate.");
      }

      setAddOpen(false);
      setToast("Candidate added successfully.");
      await loadPipelines();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to add candidate.");
    } finally {
      setIsAdding(false);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const totalApplications = useMemo(
    () =>
      pipelines.reduce(
        (sum, pipeline) =>
          sum +
          PIPELINE_STAGES.reduce(
            (stageSum, stage) => stageSum + pipeline.candidates[stage.key].length,
            0,
          ),
        0,
      ),
    [pipelines],
  );

  const toggleJob = (id: string) => {
    setCollapsedJobs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const collapseAll = () => {
    setCollapsedJobs(new Set(pipelines.map((pipeline) => pipeline.id)));
  };

  const expandAll = () => {
    setCollapsedJobs(new Set());
  };

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as DragItemData | undefined;
    if (data) setActiveDrag(data);
    setDragWidth(event.active.rect.current.initial?.width ?? null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const dragData = activeDrag ?? (event.active.data.current as DragItemData | undefined);
    if (!dragData || !event.over) {
      setOverTarget(null);
      return;
    }

    const target = resolveDropTarget(String(event.over.id));
    if (target && target.jobId === dragData.jobId && target.stage !== dragData.stage) {
      setOverTarget(target);
    } else {
      setOverTarget(null);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    const dragData = active.data.current as DragItemData | undefined;

    setActiveDrag(null);
    setDragWidth(null);
    setOverTarget(null);

    if (!dragData || !over) return;

    const overId = String(over.id);
    const overCard = parseDragId(overId);
    const overColumn = parseDropId(overId);
    const targetStage = overCard?.stage ?? overColumn?.stage;

    if (!targetStage) return;

    const targetJobId = overCard?.jobId ?? overColumn?.jobId;
    if (targetJobId !== dragData.jobId) return;

    const { jobId, stage: fromStage, candidate } = dragData;
    const toStage = targetStage;
    const candidateId = candidate.id;

    const job = pipelines.find((item) => item.id === jobId);
    if (!job) return;

    const fromList = job.candidates[fromStage];
    const oldIndex = fromList.findIndex((item) => item.id === candidateId);
    if (oldIndex === -1) return;

    if (fromStage === toStage) {
      let newIndex = oldIndex;

      if (overCard && overCard.candidateId !== candidateId) {
        newIndex = fromList.findIndex((item) => item.id === overCard.candidateId);
      } else if (overColumn) {
        newIndex = fromList.length - 1;
      }

      if (newIndex !== -1 && oldIndex !== newIndex) {
        setPipelines((current) =>
          reorderInStage(current, jobId, fromStage, oldIndex, newIndex),
        );
      }
      return;
    }

    const toList = job.candidates[toStage];
    let insertIndex = toList.length;

    if (overCard) {
      const cardIndex = toList.findIndex((item) => item.id === overCard.candidateId);
      if (cardIndex !== -1) insertIndex = cardIndex;
    }

    const previous = pipelines;
    setPipelines((current) =>
      moveCandidateToStage(
        current,
        jobId,
        candidateId,
        fromStage,
        toStage,
        insertIndex,
      ),
    );

    try {
      const response = await fetch(`/api/candidates/${candidateId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: toStage }),
      });

      if (!response.ok) {
        throw new Error("Failed to update candidate.");
      }
    } catch {
      setPipelines(previous);
    }
  };

  const handleDragCancel = () => {
    setActiveDrag(null);
    setDragWidth(null);
    setOverTarget(null);
  };

  const removeCandidateLocally = (candidateId: string) => {
    setPipelines((current) =>
      current.map((pipeline) => {
        let changed = false;
        const candidates = { ...pipeline.candidates };
        for (const stage of PIPELINE_STAGES) {
          const next = candidates[stage.key].filter((item) => item.id !== candidateId);
          if (next.length !== candidates[stage.key].length) {
            candidates[stage.key] = next;
            changed = true;
          }
        }
        return changed ? { ...pipeline, candidates } : pipeline;
      }),
    );
  };

  const handleDeleteApplication = async () => {
    if (!confirmDelete) return;

    const { id: candidateId, name } = confirmDelete;
    setIsDeleting(true);
    const previous = pipelines;
    removeCandidateLocally(candidateId);

    try {
      const response = await fetch(`/api/candidates/${candidateId}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to delete application.");
      }

      setConfirmDelete(null);
      setToast(`${name} removed from applications.`);
    } catch (err) {
      setPipelines(previous);
      setToast(err instanceof Error ? err.message : "Failed to delete application.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (
    candidateId: string,
    jobId: string,
    toStage: PipelineStage,
  ) => {
    const job = pipelines.find((item) => item.id === jobId);
    if (!job) return;

    let fromStage: PipelineStage | null = null;
    for (const stage of PIPELINE_STAGES) {
      if (job.candidates[stage.key].some((item) => item.id === candidateId)) {
        fromStage = stage.key;
        break;
      }
    }
    if (!fromStage || fromStage === toStage) return;

    const previous = pipelines;
    setPipelines((current) =>
      moveCandidateToStage(current, jobId, candidateId, fromStage, toStage),
    );

    try {
      const response = await fetch(`/api/candidates/${candidateId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: toStage }),
      });

      if (!response.ok) {
        throw new Error("Failed to update candidate.");
      }
    } catch {
      setPipelines(previous);
      setToast("Could not update candidate stage.");
    }
  };

  const listJobOptions = useMemo(
    () => pipelines.map((pipeline) => ({ id: pipeline.id, title: pipeline.title })),
    [pipelines],
  );

  const listResultCount = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    let count = 0;
    for (const pipeline of pipelines) {
      for (const stage of PIPELINE_STAGES) {
        for (const candidate of pipeline.candidates[stage.key]) {
          if (listStageFilter !== "all" && candidate.status !== listStageFilter) continue;
          if (listJobFilter !== "all" && pipeline.id !== listJobFilter) continue;
          if (q) {
            const matches =
              candidate.name.toLowerCase().includes(q) ||
              candidate.email.toLowerCase().includes(q) ||
              pipeline.title.toLowerCase().includes(q) ||
              (pipeline.team || "").toLowerCase().includes(q);
            if (!matches) continue;
          }
          count++;
        }
      }
    }
    return count;
  }, [pipelines, listSearch, listStageFilter, listJobFilter]);

  return (
    <section className="animate-fade-up min-h-[calc(100vh-100px)] space-y-6">
      <PageHeader
        title="Applications"
        description="Your hiring pipeline at a glance — drag candidates between stages as you review them."
        badge={<span className="badge badge-neutral">{totalApplications}</span>}
        action={
          canManageApplications ? (
            <button type="button" onClick={() => setAddOpen(true)} className={btnPrimary}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Add candidate
            </button>
          ) : undefined
        }
      />

      {toast && (
        <div className="rounded-xl border border-primary/20 bg-secondary px-4 py-3 text-sm text-primary">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-border bg-muted p-0.5">
            {(
              [
                ["board", "Board view", "M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"],
                ["list", "List view", "M4 6h16M4 12h16M4 18h16"],
              ] as const
            ).map(([value, label, iconPath]) => (
              <button
                key={value}
                type="button"
                onClick={() => setView(value)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  view === value
                    ? "bg-surface text-foreground shadow-sm"
                    : "text-foreground/50 hover:text-foreground"
                }`}
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={iconPath} />
                </svg>
                {label}
              </button>
            ))}
          </div>

          {view === "board" && (
            <>
              <button
                type="button"
                onClick={() => setHideEmpty((value) => !value)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  hideEmpty
                    ? "border-primary/30 bg-secondary text-primary"
                    : "border-border text-foreground/60 hover:bg-muted"
                }`}
              >
                Hide empty stages
              </button>

              <button
                type="button"
                onClick={collapsedJobs.size > 0 ? expandAll : collapseAll}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground/60 transition hover:bg-muted"
              >
                {collapsedJobs.size > 0 ? "Expand all" : "Collapse all"}
              </button>
            </>
          )}
        </div>

        {view === "list" && !isLoading && (
          <ApplicationsListToolbar
            search={listSearch}
            onSearchChange={setListSearch}
            stageFilter={listStageFilter}
            onStageFilterChange={setListStageFilter}
            jobFilter={listJobFilter}
            onJobFilterChange={setListJobFilter}
            sort={listSort}
            onSortChange={setListSort}
            jobs={listJobOptions}
            resultCount={listResultCount}
            totalCount={totalApplications}
          />
        )}
      </div>

      {isLoading ? (
        <div className="surface-card rounded-xl border border-border p-12 text-center text-sm text-foreground/50">
          Loading applications...
        </div>
      ) : view === "board" ? (
        pipelines.length === 0 ? (
          <div className="surface-card rounded-xl border border-border p-12 text-center">
            <p className="text-sm font-medium text-foreground/50">No applications yet</p>
            <p className="mt-1 text-xs text-foreground/40">
              Publish a job and share the application link to start receiving candidates.
            </p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={collisionDetection}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <div
              className={`surface-card rounded-xl border border-border ${
                activeDrag ? "overflow-visible" : "overflow-hidden"
              }`}
            >
              {pipelines.map((pipeline) => (
                <JobRow
                  key={pipeline.id}
                  pipeline={pipeline}
                  collapsed={collapsedJobs.has(pipeline.id)}
                  onToggle={() => toggleJob(pipeline.id)}
                  hideEmpty={hideEmpty}
                  activeDrag={activeDrag}
                  overTarget={overTarget}
                />
              ))}
            </div>
            {typeof document !== "undefined" &&
              createPortal(
                <DragOverlay dropAnimation={null}>
                  {activeDrag ? (
                    <div
                      className="cursor-grabbing"
                      style={dragWidth != null ? { width: dragWidth } : undefined}
                    >
                      <CandidateCardContent
                        candidate={activeDrag.candidate}
                        isDragging
                        moveHandle={
                          <span className="grid h-7 w-7 shrink-0 place-content-center rounded-md text-primary">
                            <MoveIcon />
                          </span>
                        }
                      />
                    </div>
                  ) : null}
                </DragOverlay>,
                document.body,
              )}
          </DndContext>
        )
      ) : (
        <ApplicationsListView
          pipelines={pipelines}
          canManage={canManageApplications}
          search={listSearch}
          stageFilter={listStageFilter}
          jobFilter={listJobFilter}
          sort={listSort}
          onStatusChange={handleStatusChange}
          onDelete={canManageApplications ? setConfirmDelete : undefined}
        />
      )}

      <AddCandidateModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAddCandidate}
        isSubmitting={isAdding}
        jobs={jobs}
      />

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            disabled={isDeleting}
            onClick={() => setConfirmDelete(null)}
            className="absolute inset-0 bg-transparent backdrop-blur-md"
          />
          <div className="animate-fade-up relative w-full max-w-sm overflow-hidden rounded-2xl border border-border/80 bg-surface p-6 shadow-[0_32px_64px_-24px_rgba(var(--shadow-color),0.28)]">
            <h2 className="text-lg font-semibold text-foreground">Delete application?</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/55">
              <span className="font-medium text-foreground/75">{confirmDelete.name}</span>
              {" "}
              will be permanently removed from{" "}
              <span className="font-medium text-foreground/75">{confirmDelete.jobTitle}</span>
              , including their resume and related interview records. This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-foreground/55 transition hover:bg-muted disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleDeleteApplication()}
                className="rounded-xl bg-destructive px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {isDeleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
