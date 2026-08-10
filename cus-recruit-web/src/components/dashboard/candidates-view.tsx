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
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

import {
  AddCandidateModal,
  type AddCandidateFormData,
} from "@/components/dashboard/add-candidate-modal";
import {
  CandidateDetailModal,
  type CandidateNavItem,
} from "@/components/dashboard/candidate-detail-modal";
import { PageHeader } from "@/components/ui/page-header";
import { useSession } from "@/hooks/use-session";
import { redirectIfDeactivated } from "@/lib/api-auth";
import { PIPELINE_STAGES, type PipelineStage } from "@/lib/stages";
import { formatShortDate } from "@/lib/time";
import type { Job, JobPipeline, PipelineCandidate } from "@/lib/types";
import { btnPrimary, inputClass } from "@/lib/ui";

export type CandidateRow = PipelineCandidate & {
  jobTitle: string;
  jobTeam: string;
};

type DragData = {
  stage: PipelineStage;
  candidate: CandidateRow;
};

const collisionDetection: CollisionDetection = (args) => {
  const filterActive = <T extends { id: string | number }>(collisions: T[]) =>
    collisions.filter((collision) => collision.id !== args.active.id);

  const pointerCollisions = filterActive(pointerWithin(args));
  if (pointerCollisions.length > 0) return pointerCollisions;
  return filterActive(rectIntersection(args));
};

function sourceLabel(source: CandidateRow["source"]) {
  return source === "manual" ? "Added by admin" : "Applied";
}

function sourceBadgeClass(source: CandidateRow["source"]) {
  return source === "manual"
    ? "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"
    : "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300";
}

function stageMeta(status: string) {
  return (
    PIPELINE_STAGES.find((stage) => stage.key === status) ?? {
      key: status,
      label: status,
      color: "bg-muted text-foreground/60",
    }
  );
}

function flattenPipelines(pipelines: JobPipeline[]): CandidateRow[] {
  const rows: CandidateRow[] = [];
  for (const pipeline of pipelines) {
    for (const stage of PIPELINE_STAGES) {
      for (const candidate of pipeline.candidates[stage.key]) {
        rows.push({
          ...candidate,
          jobTitle: pipeline.title,
          jobTeam: pipeline.team || "No department",
        });
      }
    }
  }
  return rows.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function MoveIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
    </svg>
  );
}

function BoardCard({
  candidate,
  isDragging,
  onOpen,
  dragHandle,
}: {
  candidate: CandidateRow;
  isDragging?: boolean;
  onOpen?: () => void;
  dragHandle?: React.ReactNode;
}) {
  return (
    <article
      className={`rounded-lg border border-border bg-surface p-3 text-left ${
        isDragging
          ? "cursor-grabbing border-primary/30 shadow-lg"
          : "cursor-pointer transition hover:border-primary/25 hover:shadow-sm"
      }`}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onOpen?.();
      }}
      role={onOpen ? "button" : undefined}
      tabIndex={onOpen ? 0 : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={`grid h-8 w-8 shrink-0 place-content-center rounded-full text-xs font-bold ${candidate.avatarColor}`}
        >
          {candidate.initials}
        </span>
        <div className="flex items-center gap-1.5">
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
          {dragHandle}
        </div>
      </div>
      <p className="mt-2 text-sm font-semibold text-foreground">{candidate.name}</p>
      <p className="mt-0.5 truncate text-xs text-foreground/50">{candidate.jobTitle}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${sourceBadgeClass(candidate.source)}`}
        >
          {sourceLabel(candidate.source)}
        </span>
      </div>
    </article>
  );
}

function SortableBoardCard({
  candidate,
  onOpen,
}: {
  candidate: CandidateRow;
  onOpen: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: candidate.id,
    data: { stage: candidate.status, candidate } satisfies DragData,
  });

  const style = {
    transform: isDragging ? undefined : CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={isDragging ? "opacity-40" : undefined}
    >
      <BoardCard
        candidate={candidate}
        onOpen={onOpen}
        dragHandle={
          <button
            type="button"
            aria-label={`Move ${candidate.name}`}
            className="grid h-7 w-7 place-content-center rounded-md cursor-grab text-foreground/35 transition hover:bg-muted hover:text-primary"
            onClick={(e) => e.stopPropagation()}
            {...listeners}
            {...attributes}
          >
            <MoveIcon />
          </button>
        }
      />
    </div>
  );
}

function StageColumn({
  stage,
  label,
  candidates,
  onOpen,
}: {
  stage: PipelineStage;
  label: string;
  candidates: CandidateRow[];
  onOpen: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[280px] min-w-[220px] flex-1 flex-col rounded-xl border border-border bg-muted/30 ${
        isOver ? "ring-2 ring-primary/25" : ""
      }`}
    >
      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/45">
          {label}
        </p>
        <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-foreground/50">
          {candidates.length}
        </span>
      </div>
      <SortableContext
        items={candidates.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex-1 space-y-2 overflow-y-auto p-2.5">
          {candidates.map((candidate) => (
            <SortableBoardCard
              key={candidate.id}
              candidate={candidate}
              onOpen={() => onOpen(candidate.id)}
            />
          ))}
          {candidates.length === 0 && (
            <div className="rounded-lg border border-dashed border-border/80 py-10 text-center text-[11px] text-foreground/30">
              No candidates
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

function ListRow({
  candidate,
  onOpen,
}: {
  candidate: CandidateRow;
  onOpen: () => void;
}) {
  const stage = stageMeta(candidate.status);

  return (
    <tr
      className="cursor-pointer border-b border-border/70 transition hover:bg-muted/40"
      onClick={onOpen}
    >
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <span
            className={`grid h-9 w-9 shrink-0 place-content-center rounded-full text-xs font-bold ${candidate.avatarColor}`}
          >
            {candidate.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {candidate.name}
            </p>
            <p className="truncate text-xs text-foreground/45">
              {candidate.jobTitle}
              {candidate.jobTeam ? ` — ${candidate.jobTeam}` : ""}
            </p>
          </div>
        </div>
      </td>
      <td className="hidden px-3 py-3.5 md:table-cell">
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${sourceBadgeClass(candidate.source)}`}
        >
          {sourceLabel(candidate.source)}
        </span>
      </td>
      <td className="px-3 py-3.5">
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${stage.color}`}
        >
          {stage.label}
        </span>
      </td>
      <td className="hidden px-3 py-3.5 text-sm text-foreground/55 lg:table-cell">
        <span className="inline-flex items-center gap-1.5">
          <svg className="h-3.5 w-3.5 text-foreground/35" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {formatShortDate(candidate.createdAt)}
        </span>
      </td>
      <td className="hidden px-3 py-3.5 text-sm text-foreground/55 xl:table-cell">
        {candidate.appliedAgo}
      </td>
      <td className="hidden px-3 py-3.5 xl:table-cell">
        <div className="flex flex-wrap gap-1">
          {candidate.education && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground/55">
              {candidate.education}
            </span>
          )}
          {candidate.yearsExperience != null && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground/55">
              {candidate.yearsExperience}y
            </span>
          )}
        </div>
      </td>
    </tr>
  );
}

export function CandidatesView() {
  const router = useRouter();
  const { hasPermission } = useSession();
  const canManage = hasPermission("applications.manage");

  const [pipelines, setPipelines] = useState<JobPipeline[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<"list" | "board">("list");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<string | null>(null);
  const [sourceFilter, setSourceFilter] = useState<"all" | "application" | "manual">("all");
  const [statusFilter, setStatusFilter] = useState<PipelineStage | "all">("all");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<DragData | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/candidates");
      const data = (await response.json()) as {
        pipelines?: JobPipeline[];
        jobs?: Job[];
        message?: string;
      };

      if (!response.ok) {
        if (redirectIfDeactivated(response, data, router.replace)) return;
        throw new Error(data.message ?? "Failed to load candidates.");
      }

      setPipelines(data.pipelines ?? []);
      setJobs(data.jobs ?? []);
    } catch {
      setPipelines([]);
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const allRows = useMemo(() => flattenPipelines(pipelines), [pipelines]);

  const departments = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of allRows) {
      const key = row.jobTeam || "No department";
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [allRows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows.filter((row) => {
      if (department && (row.jobTeam || "No department") !== department) return false;
      if (sourceFilter !== "all" && row.source !== sourceFilter) return false;
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.jobTitle.toLowerCase().includes(q)
      );
    });
  }, [allRows, department, search, sourceFilter, statusFilter]);

  const navItems: CandidateNavItem[] = useMemo(
    () =>
      filteredRows.map((row) => ({
        id: row.id,
        name: row.name,
        initials: row.initials,
        avatarColor: row.avatarColor,
      })),
    [filteredRows],
  );

  const boardByStage = useMemo(() => {
    const grouped = Object.fromEntries(
      PIPELINE_STAGES.map((s) => [s.key, [] as CandidateRow[]]),
    ) as Record<PipelineStage, CandidateRow[]>;

    for (const row of filteredRows) {
      grouped[row.status]?.push(row);
    }
    return grouped;
  }, [filteredRows]);

  const updateLocalStatus = (candidateId: string, status: PipelineStage) => {
    setPipelines((current) =>
      current.map((pipeline) => {
        let found: PipelineCandidate | undefined;
        let fromStage: PipelineStage | null = null;

        for (const stage of PIPELINE_STAGES) {
          const match = pipeline.candidates[stage.key].find((c) => c.id === candidateId);
          if (match) {
            found = match;
            fromStage = stage.key;
            break;
          }
        }

        if (!found || !fromStage || fromStage === status) return pipeline;

        return {
          ...pipeline,
          candidates: {
            ...pipeline.candidates,
            [fromStage]: pipeline.candidates[fromStage].filter((c) => c.id !== candidateId),
            [status]: [
              ...pipeline.candidates[status],
              { ...found, status },
            ],
          },
        };
      }),
    );
  };

  const handleStatusChange = async (candidateId: string, status: PipelineStage) => {
    const previous = pipelines;
    updateLocalStatus(candidateId, status);

    try {
      const response = await fetch(`/api/candidates/${candidateId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Failed to update");
    } catch {
      setPipelines(previous);
      setToast("Could not update candidate stage.");
    }
  };

  const handleDeleteCandidate = async (candidateId: string) => {
    const previous = pipelines;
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

    try {
      const response = await fetch(`/api/candidates/${candidateId}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as { message?: string };
      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to delete application.");
      }
      setToast("Application deleted.");
    } catch (err) {
      setPipelines(previous);
      setToast(err instanceof Error ? err.message : "Failed to delete application.");
      throw err;
    }
  };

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
      await load();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to add candidate.");
    } finally {
      setIsAdding(false);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as DragData | undefined;
    if (data) setActiveDrag(data);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const drag = activeDrag ?? (event.active.data.current as DragData | undefined);
    setActiveDrag(null);
    if (!drag || !event.over) return;

    const overId = String(event.over.id);
    let toStage: PipelineStage | null = null;

    if (PIPELINE_STAGES.some((s) => s.key === overId)) {
      toStage = overId as PipelineStage;
    } else {
      const overCandidate = filteredRows.find((r) => r.id === overId);
      if (overCandidate) toStage = overCandidate.status;
    }

    if (!toStage || toStage === drag.candidate.status) return;
    await handleStatusChange(drag.candidate.id, toStage);
  };

  return (
    <section className="animate-fade-up space-y-5">
      <PageHeader
        title="All candidates"
        badge={
          <span className="badge badge-neutral">{filteredRows.length}</span>
        }
        description="Everyone who applied or was added by your team."
        action={
          canManage ? (
            <button type="button" onClick={() => setAddOpen(true)} className={btnPrimary}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Add candidates
            </button>
          ) : undefined
        }
      />

      {toast && (
        <div className="rounded-xl border border-primary/20 bg-secondary px-4 py-3 text-sm text-primary">
          {toast}
        </div>
      )}

      <div className="flex flex-col gap-5 lg:flex-row">
        {/* Main */}
        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <svg
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/35"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search candidates…"
                  className={`${inputClass} w-56 py-2 pl-9 pr-3 sm:w-64`}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as PipelineStage | "all")
                }
                className="rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground outline-none focus:border-primary/50"
              >
                <option value="all">All stages</option>
                {PIPELINE_STAGES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>

              <select
                value={sourceFilter}
                onChange={(e) =>
                  setSourceFilter(e.target.value as "all" | "application" | "manual")
                }
                className="rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground outline-none focus:border-primary/50"
              >
                <option value="all">All sources</option>
                <option value="application">Applied</option>
                <option value="manual">Added by admin</option>
              </select>
            </div>

            <div className="flex rounded-lg border border-border bg-muted p-0.5">
              {(
                [
                  ["list", "List"],
                  ["board", "Board"],
                ] as const
              ).map(([value, label]) => (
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
                  {value === "list" ? (
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  ) : (
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                    </svg>
                  )}
                  {label}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="surface-card rounded-xl border border-border p-12 text-center text-sm text-foreground/50">
              Loading candidates…
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="surface-card rounded-xl border border-border p-12 text-center">
              <p className="text-sm font-medium text-foreground/50">No candidates found</p>
              <p className="mt-1 text-xs text-foreground/40">
                {allRows.length === 0
                  ? "Candidates who apply or are added manually will show up here."
                  : "Try adjusting your search or filters."}
              </p>
            </div>
          ) : view === "list" ? (
            <div className="surface-card overflow-hidden rounded-xl border border-border">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left">
                  <thead>
                    <tr className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
                      <th className="px-4 py-3 font-semibold">Name</th>
                      <th className="hidden px-3 py-3 font-semibold md:table-cell">
                        Candidate status
                      </th>
                      <th className="px-3 py-3 font-semibold">Application status</th>
                      <th className="hidden px-3 py-3 font-semibold lg:table-cell">
                        Created
                      </th>
                      <th className="hidden px-3 py-3 font-semibold xl:table-cell">
                        Last activity
                      </th>
                      <th className="hidden px-3 py-3 font-semibold xl:table-cell">
                        Tags
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row) => (
                      <ListRow
                        key={row.id}
                        candidate={row}
                        onOpen={() => setSelectedId(row.id)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={collisionDetection}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragCancel={() => setActiveDrag(null)}
            >
              <div className="flex gap-3 overflow-x-auto pb-2">
                {PIPELINE_STAGES.map((stage) => (
                  <StageColumn
                    key={stage.key}
                    stage={stage.key}
                    label={stage.label}
                    candidates={boardByStage[stage.key]}
                    onOpen={setSelectedId}
                  />
                ))}
              </div>
              {typeof document !== "undefined" &&
                createPortal(
                  <DragOverlay dropAnimation={null}>
                    {activeDrag ? (
                      <div className="w-[220px]">
                        <BoardCard candidate={activeDrag.candidate} isDragging />
                      </div>
                    ) : null}
                  </DragOverlay>,
                  document.body,
                )}
            </DndContext>
          )}
        </div>

        {/* Sidebar */}
        <aside className="w-full shrink-0 space-y-5 lg:w-56 xl:w-64">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
              Segments
            </p>
            <button
              type="button"
              onClick={() => {
                setDepartment(null);
                setSourceFilter("all");
                setStatusFilter("all");
                setSearch("");
              }}
              className={`mt-2 flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${
                !department && sourceFilter === "all" && statusFilter === "all" && !search
                  ? "bg-primary/10 text-primary"
                  : "text-foreground/65 hover:bg-muted"
              }`}
            >
              All candidates
              <span className="text-xs text-foreground/40">{allRows.length}</span>
            </button>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
              Departments & roles
            </p>
            <ul className="mt-2 space-y-0.5">
              {departments.map(([name, count]) => (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() =>
                      setDepartment((prev) => (prev === name ? null : name))
                    }
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                      department === name
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-foreground/65 hover:bg-muted"
                    }`}
                  >
                    <span className="truncate">{name}</span>
                    <span className="ml-2 shrink-0 text-xs text-foreground/40">{count}</span>
                  </button>
                </li>
              ))}
              {departments.length === 0 && (
                <li className="px-3 py-2 text-xs text-foreground/40">No departments yet</li>
              )}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
              Source
            </p>
            <ul className="mt-2 space-y-0.5">
              {(
                [
                  ["application", "Applied", allRows.filter((r) => r.source === "application").length],
                  ["manual", "Added by admin", allRows.filter((r) => r.source === "manual").length],
                ] as const
              ).map(([key, label, count]) => (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() =>
                      setSourceFilter((prev) => (prev === key ? "all" : key))
                    }
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                      sourceFilter === key
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-foreground/65 hover:bg-muted"
                    }`}
                  >
                    <span>{label}</span>
                    <span className="text-xs text-foreground/40">{count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <CandidateDetailModal
        open={Boolean(selectedId)}
        candidateId={selectedId}
        candidates={navItems}
        onClose={() => setSelectedId(null)}
        onNavigate={setSelectedId}
        onStatusChange={canManage ? handleStatusChange : undefined}
        onDelete={canManage ? handleDeleteCandidate : undefined}
      />

      <AddCandidateModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAddCandidate}
        isSubmitting={isAdding}
        jobs={jobs}
      />
    </section>
  );
}
