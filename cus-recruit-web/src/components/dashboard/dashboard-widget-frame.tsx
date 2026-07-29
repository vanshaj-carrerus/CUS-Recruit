"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ReactNode } from "react";

import type { WidgetSpan } from "@/components/dashboard/dashboard-widget-registry";

const SPAN_CLASSES: Record<WidgetSpan, string> = {
  quarter: "xl:col-span-1",
  half: "sm:col-span-2 xl:col-span-2",
  full: "sm:col-span-2 xl:col-span-4",
};

export function DashboardWidgetFrame({
  id,
  title,
  span,
  editing,
  onRemove,
  children,
}: {
  id: string;
  title: string;
  span: WidgetSpan;
  editing: boolean;
  onRemove: () => void;
  children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled: !editing,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative ${SPAN_CLASSES[span]} ${isDragging ? "z-20 opacity-90" : ""}`}
    >
      {editing && (
        <div className="pointer-events-none absolute inset-0 z-10 rounded-2xl border-2 border-dashed border-primary/30" />
      )}

      {editing && (
        <div className="absolute -top-2.5 right-3 z-20 flex items-center gap-1.5">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag to reorder ${title}`}
            title="Drag to reorder"
            className="grid h-7 w-7 touch-none cursor-grab place-content-center rounded-full border border-border bg-surface text-foreground/50 shadow-sm transition hover:text-primary active:cursor-grabbing"
          >
            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
              <circle cx="7" cy="5" r="1.4" />
              <circle cx="13" cy="5" r="1.4" />
              <circle cx="7" cy="10" r="1.4" />
              <circle cx="13" cy="10" r="1.4" />
              <circle cx="7" cy="15" r="1.4" />
              <circle cx="13" cy="15" r="1.4" />
            </svg>
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${title}`}
            title="Remove widget"
            className="grid h-7 w-7 place-content-center rounded-full border border-border bg-surface text-foreground/50 shadow-sm transition hover:border-destructive/40 hover:text-destructive"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      <div className={editing ? "pointer-events-none select-none" : ""}>{children}</div>
    </div>
  );
}
