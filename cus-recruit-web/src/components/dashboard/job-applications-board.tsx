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
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { PIPELINE_STAGES, type PipelineStage } from "@/lib/stages";
import { useCandidatesLiveSync } from "@/lib/extension-sync";
import type { JobPipeline, JobWithCounts, PipelineCandidate } from "@/lib/types";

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
  pipeline: JobPipeline,
  stage: PipelineStage,
  fromIndex: number,
  toIndex: number,
): JobPipeline {
  return {
    ...pipeline,
    candidates: {
      ...pipeline.candidates,
      [stage]: arrayMove(pipeline.candidates[stage], fromIndex, toIndex),
    },
  };
}

function moveCandidateToStage(
  pipeline: JobPipeline,
  candidateId: string,
  fromStage: PipelineStage,
  toStage: PipelineStage,
  toIndex?: number,
): JobPipeline {
  if (fromStage === toStage) return pipeline;

  const candidate = pipeline.candidates[fromStage].find((item) => item.id === candidateId);
  if (!candidate) return pipeline;

  const fromList = pipeline.candidates[fromStage].filter((item) => item.id !== candidateId);
  const toList = [...pipeline.candidates[toStage]];
  const index =
    toIndex !== undefined && toIndex >= 0
      ? Math.min(toIndex, toList.length)
      : toList.length;

  toList.splice(index, 0, { ...candidate, status: toStage });

  return {
    ...pipeline,
    candidates: {
      ...pipeline.candidates,
      [fromStage]: fromList,
      [toStage]: toList,
    },
  };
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
          href={`/dashboard/candidates/${candidate.id}?from=${encodeURIComponent(`/dashboard/jobs/${jobId}`)}`}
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
      className={`flex min-h-[480px] min-w-[220px] flex-1 flex-col border-r border-border/60 transition last:border-r-0 ${
        isDropTarget
          ? "bg-secondary/50 ring-2 ring-inset ring-primary/20"
          : isAvailableDrop
            ? "bg-secondary/20"
            : "bg-muted/20"
      }`}
    >
      <div className="border-b border-border/60 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-foreground/50">
          {label}
          <span className="ml-1.5 text-foreground/35">({candidates.length})</span>
        </p>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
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
              <div className="rounded-lg border border-dashed border-border/80 py-12 text-center text-[11px] text-foreground/30">
                Empty
              </div>
            )}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}

const jobTabs = ["Applications", "Activity", "Promote", "Calendar", "Analytics"] as const;

export function JobApplicationsBoard({ jobId }: { jobId: string }) {
  const [job, setJob] = useState<JobWithCounts | null>(null);
  const [pipeline, setPipeline] = useState<JobPipeline | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [hideEmpty, setHideEmpty] = useState(false);
  const [activeDrag, setActiveDrag] = useState<DragItemData | null>(null);
  const [dragWidth, setDragWidth] = useState<number | null>(null);
  const [overTarget, setOverTarget] = useState<{ jobId: string; stage: PipelineStage } | null>(
    null,
  );

  const loadData = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) {
      setIsLoading(true);
      setError("");
    }

    try {
      const [jobRes, pipelineRes] = await Promise.all([
        fetch(`/api/jobs/${jobId}`),
        fetch(`/api/candidates?jobId=${jobId}`),
      ]);

      const jobData = (await jobRes.json()) as { job?: JobWithCounts; message?: string };
      const pipelineData = (await pipelineRes.json()) as {
        pipelines?: JobPipeline[];
        message?: string;
      };

      if (!jobRes.ok || !jobData.job) {
        throw new Error(jobData.message ?? "Job not found.");
      }

      if (!pipelineRes.ok) {
        throw new Error(pipelineData.message ?? "Failed to load applications.");
      }

      setJob(jobData.job);
      setPipeline(pipelineData.pipelines?.[0] ?? null);
      setError("");
    } catch (err) {
      if (!opts?.silent) {
        setError(err instanceof Error ? err.message : "Failed to load job applications.");
        setJob(null);
        setPipeline(null);
      }
    } finally {
      if (!opts?.silent) setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useCandidatesLiveSync(() => {
    void loadData({ silent: true });
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const totalApplications = useMemo(() => {
    if (!pipeline) return 0;
    return PIPELINE_STAGES.reduce(
      (sum, stage) => sum + pipeline.candidates[stage.key].length,
      0,
    );
  }, [pipeline]);

  const visibleStages = useMemo(() => {
    if (!pipeline) return PIPELINE_STAGES;
    if (!hideEmpty) return PIPELINE_STAGES;
    return PIPELINE_STAGES.filter((stage) => pipeline.candidates[stage.key].length > 0);
  }, [pipeline, hideEmpty]);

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

    if (!dragData || !over || !pipeline) return;

    const overId = String(over.id);
    const overCard = parseDragId(overId);
    const overColumn = parseDropId(overId);
    const targetStage = overCard?.stage ?? overColumn?.stage;

    if (!targetStage) return;

    const targetJobId = overCard?.jobId ?? overColumn?.jobId;
    if (targetJobId !== dragData.jobId) return;

    const { stage: fromStage, candidate } = dragData;
    const toStage = targetStage;
    const candidateId = candidate.id;

    const fromList = pipeline.candidates[fromStage];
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
        setPipeline((current) =>
          current ? reorderInStage(current, fromStage, oldIndex, newIndex) : current,
        );
      }
      return;
    }

    const toList = pipeline.candidates[toStage];
    let insertIndex = toList.length;

    if (overCard) {
      const cardIndex = toList.findIndex((item) => item.id === overCard.candidateId);
      if (cardIndex !== -1) insertIndex = cardIndex;
    }

    const previous = pipeline;
    setPipeline((current) =>
      current
        ? moveCandidateToStage(current, candidateId, fromStage, toStage, insertIndex)
        : current,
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
      setPipeline(previous);
    }
  };

  const handleDragCancel = () => {
    setActiveDrag(null);
    setDragWidth(null);
    setOverTarget(null);
  };

  if (isLoading) {
    return (
      <div className="surface-card rounded-xl border border-border p-12 text-center text-sm text-foreground/50">
        Loading job applications...
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground/60 transition hover:text-primary"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to jobs
        </Link>
        <div className="surface-card rounded-xl border border-border p-12 text-center">
          <p className="text-sm font-medium text-foreground/50">{error || "Job not found."}</p>
        </div>
      </div>
    );
  }

  return (
    <section className="animate-fade-up space-y-6">
      <Link
        href="/dashboard/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground/60 transition hover:text-primary"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to jobs
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {job.title}
            </h1>
            {job.pinned && (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200">
                Pinned
              </span>
            )}
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">
              {totalApplications}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1 border-b border-border">
            {jobTabs.map((tab) => {
              const isApplications = tab === "Applications";
              const isAnalytics = tab === "Analytics";
              const className = `relative px-3 py-2 text-sm font-medium transition ${
                isApplications
                  ? "text-primary"
                  : "text-foreground/50 hover:text-foreground"
              }`;

              if (isAnalytics) {
                return (
                  <Link
                    key={tab}
                    href={`/dashboard/jobs/${jobId}/analytics`}
                    className={className}
                  >
                    {tab}
                  </Link>
                );
              }

              return (
                <button
                  key={tab}
                  type="button"
                  className={className}
                  disabled={!isApplications}
                >
                  {tab}
                  {isApplications && (
                    <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
              job.status === "published"
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                job.status === "published" ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {job.status === "published" ? "Published" : "Draft"}
          </span>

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
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-[0_4px_14px_-4px_rgba(var(--primary-shadow),0.5)] transition hover:-translate-y-px hover:shadow-[0_6px_20px_-4px_rgba(var(--primary-shadow),0.55)]"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add candidates
          </button>
        </div>
      </div>

      {!pipeline ? (
        <div className="surface-card rounded-xl border border-border p-12 text-center">
          <p className="text-sm font-medium text-foreground/50">No applications yet</p>
          <p className="mt-1 text-xs text-foreground/40">
            Publish this job and share the application link to start receiving candidates.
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
            className={`surface-card overflow-hidden rounded-xl border border-border ${
              activeDrag ? "overflow-visible" : ""
            }`}
          >
            <div className="flex overflow-x-auto">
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
      )}
    </section>
  );
}
