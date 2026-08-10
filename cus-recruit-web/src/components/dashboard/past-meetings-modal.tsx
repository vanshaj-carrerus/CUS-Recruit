"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { btnSecondary } from "@/lib/ui";

export type PastMeetingItem = {
  id: string;
  token: string;
  topic: string;
  meetingNumber?: string;
  startTime: string | null;
  durationMinutes: number;
  timezone: string;
  status?: string;
  candidateJoinPath: string;
  candidateId?: string | null;
  jobId?: string | null;
  createdAt?: string;
};

function formatMeetingDate(iso: string | null, timezone: string) {
  if (!iso) return "Date TBD";
  try {
    return new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: timezone || undefined,
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
}

function formatMeetingTime(iso: string | null, timezone: string) {
  if (!iso) return "Time TBD";
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
      timeZone: timezone || undefined,
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
  }
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function pastDayLabel(date: Date, now = new Date()) {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (dayKey(date) === dayKey(now)) {
    return `Today, ${date.toLocaleString(undefined, { month: "short", day: "numeric" })}`;
  }
  if (dayKey(date) === dayKey(yesterday)) {
    return `Yesterday, ${date.toLocaleString(undefined, { month: "short", day: "numeric" })}`;
  }
  return date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function statusLabel(status?: string) {
  if (status === "completed") return "Completed";
  if (status === "cancelled") return "Cancelled";
  return "Ended";
}

function statusTone(status?: string) {
  if (status === "cancelled") return "bg-destructive/10 text-destructive border-destructive/20";
  if (status === "completed") return "bg-success/10 text-success border-success/20";
  return "bg-muted text-foreground/60 border-border";
}

function MeetingDetailModal({
  meeting,
  onClose,
}: {
  meeting: PastMeetingItem;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-110 flex items-start justify-center overflow-y-auto px-4 py-6 sm:px-6 sm:pt-[12vh] sm:pb-10">
      <button
        type="button"
        aria-label="Close meeting details"
        onClick={onClose}
        className="fixed inset-0 bg-foreground/50 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="past-meeting-detail-title"
        className="animate-scale-in relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_80px_-20px_rgba(var(--shadow-color),0.55)]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/40">
              Meeting details
            </p>
            <h3
              id="past-meeting-detail-title"
              className="mt-1 truncate text-lg font-semibold tracking-tight text-foreground"
            >
              {meeting.topic}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-content-center rounded-xl border border-border bg-muted/40 text-foreground/50 transition hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="space-y-4 px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusTone(meeting.status)}`}
            >
              {statusLabel(meeting.status)}
            </span>
            <span className="text-xs text-foreground/45">Zoom interview</span>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-foreground/45">Date</dt>
              <dd className="text-right font-medium text-foreground">
                {formatMeetingDate(meeting.startTime, meeting.timezone)}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-foreground/45">Time</dt>
              <dd className="text-right font-medium text-foreground">
                {formatMeetingTime(meeting.startTime, meeting.timezone)}
                {meeting.timezone ? (
                  <span className="mt-0.5 block text-xs font-normal text-foreground/40">
                    {meeting.timezone}
                  </span>
                ) : null}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-foreground/45">Duration</dt>
              <dd className="text-right font-medium text-foreground">
                {meeting.durationMinutes} min
              </dd>
            </div>
            {meeting.meetingNumber ? (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-foreground/45">Meeting ID</dt>
                <dd className="text-right font-medium tabular-nums text-foreground">
                  {meeting.meetingNumber}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>

        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-5 py-4 sm:px-6">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Close
          </button>
          <Link
            href={meeting.candidateJoinPath}
            target="_blank"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Open lobby
          </Link>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

export function PastMeetingsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meetings, setMeetings] = useState<PastMeetingItem[]>([]);
  const [selected, setSelected] = useState<PastMeetingItem | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadPastMeetings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/dashboard/meetings?range=past&limit=50");
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(payload?.message || "Failed to load past meetings");
      }
      const payload = await response.json();
      setMeetings((payload.meetings ?? []) as PastMeetingItem[]);
    } catch (err) {
      setMeetings([]);
      setError(err instanceof Error ? err.message : "Failed to load past meetings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) {
      setSelected(null);
      return;
    }
    void loadPastMeetings();
  }, [open, loadPastMeetings]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !selected) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, selected]);

  const groups = useMemo(() => {
    const withDates = meetings
      .filter((m) => m.startTime)
      .map((m) => ({ ...m, at: new Date(m.startTime as string) }));

    const result: { label: string; items: typeof withDates }[] = [];
    for (const item of withDates) {
      const label = pastDayLabel(item.at);
      const existing = result.find((g) => g.label === label);
      if (existing) existing.items.push(item);
      else result.push({ label, items: [item] });
    }
    return result;
  }, [meetings]);

  if (!open || !mounted) return null;

  return createPortal(
    <>
      <div className="fixed inset-0 z-100 flex items-start justify-center overflow-y-auto px-4 py-6 sm:px-6 sm:pt-[8vh] sm:pb-10">
        <button
          type="button"
          aria-label="Close past meetings"
          onClick={onClose}
          className="fixed inset-0 bg-foreground/40 backdrop-blur-sm"
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="past-meetings-title"
          className="animate-scale-in relative z-10 flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_80px_-20px_rgba(var(--shadow-color),0.55)]"
          onClick={(e) => e.stopPropagation()}
        >
          <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-6 py-5 sm:px-8 sm:py-6">
            <div className="min-w-0">
              <h2
                id="past-meetings-title"
                className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
              >
                Past meetings
              </h2>
              <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-foreground/55">
                Interviews from the last 30 days. Select a meeting to view details.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="grid h-10 w-10 shrink-0 place-content-center rounded-xl border border-border bg-muted/40 text-foreground/50 transition hover:bg-muted hover:text-foreground"
              aria-label="Close"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </header>

          <div className="max-h-[min(60vh,520px)] overflow-y-auto px-6 py-5 sm:px-8">
            {loading ? (
              <div className="space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-muted/60" />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-6 text-center">
                <p className="text-sm text-destructive">{error}</p>
                <button
                  type="button"
                  onClick={() => void loadPastMeetings()}
                  className="mt-3 text-xs font-medium text-primary hover:underline"
                >
                  Try again
                </button>
              </div>
            ) : groups.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-foreground/70">No past meetings</p>
                <p className="mt-1 text-xs text-foreground/40">
                  Interviews from the last 30 days will show up here.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {groups.map((group) => (
                  <div key={group.label}>
                    <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/35">
                      {group.label}
                    </p>
                    <ul className="space-y-2">
                      {group.items.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => setSelected(item)}
                            className="flex w-full items-start gap-3 rounded-xl border border-border bg-muted/20 px-3.5 py-3 text-left transition hover:border-primary/35 hover:bg-primary/5"
                          >
                            <div className="w-14 shrink-0 pt-0.5 text-right text-xs font-medium tabular-nums text-foreground/45">
                              {formatMeetingTime(item.startTime, item.timezone)}
                            </div>
                            <div className="min-w-0 flex-1 border-l border-border pl-3">
                              <div className="flex items-start justify-between gap-2">
                                <p className="truncate text-sm font-medium text-foreground">
                                  {item.topic}
                                </p>
                                <span
                                  className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusTone(item.status)}`}
                                >
                                  {statusLabel(item.status)}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-foreground/40">
                                {item.durationMinutes} min · Zoom lobby
                              </p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>

          <footer className="flex shrink-0 items-center justify-end border-t border-border px-6 py-4 sm:px-8">
            <button type="button" onClick={onClose} className={btnSecondary}>
              Close
            </button>
          </footer>
        </div>
      </div>

      {selected ? (
        <MeetingDetailModal meeting={selected} onClose={() => setSelected(null)} />
      ) : null}
    </>,
    document.body,
  );
}
