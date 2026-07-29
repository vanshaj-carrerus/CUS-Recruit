"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import {
  ScheduleInterviewModal,
  type ScheduleInterviewFormData,
} from "@/components/dashboard/schedule-interview-modal";
import { useSession } from "@/hooks/use-session";
import {
  formatInterviewDateTime,
  formatInterviewScheduleMessage,
  formatLobbyOpensLabel,
  getInterviewScheduleState,
  toLocalDateTimeParts,
  type InterviewScheduleStatus,
} from "@/lib/interview-schedule";
import { btnPrimary, btnSecondary, inputClass } from "@/lib/ui";

type AdminInterview = {
  id: string;
  topic: string;
  startTime: string | null;
  durationMinutes: number;
  timezone: string;
  candidateId: string | null;
  jobId: string | null;
};

type LobbyMeta = {
  topic: string;
  startTime: string | null;
  durationMinutes: number;
  timezone: string;
  zoomJoinUrl: string | null;
  sdkConfigured: boolean;
  scheduleStatus: InterviewScheduleStatus;
  scheduleMessage: string;
  opensAt: string | null;
  startsAt: string | null;
};

type JoinPayload = {
  meetingNumber: string;
  password: string;
  signature: string;
  sdkKey: string;
};

interface ZoomInterviewLobbyProps {
  token: string;
}

function formatCountdown(target: Date, now: Date): string {
  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return "< 1m";
}

function getDateParts(date: Date, timezone: string) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).formatToParts(date);

    const get = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((part) => part.type === type)?.value ?? "";

    return {
      weekday: get("weekday"),
      month: get("month"),
      day: get("day"),
      year: get("year"),
      time: `${get("hour")}:${get("minute")} ${get("dayPeriod")}`.trim(),
    };
  } catch {
    return {
      weekday: date.toLocaleDateString(undefined, { weekday: "short" }),
      month: date.toLocaleDateString(undefined, { month: "short" }),
      day: String(date.getDate()),
      year: String(date.getFullYear()),
      time: date.toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
      }),
    };
  }
}

function StatusBadge({
  status,
}: {
  status: InterviewScheduleStatus | "loading";
}) {
  const config = {
    loading: {
      label: "Loading",
      className: "border-border bg-muted/50 text-foreground/60",
      dot: "bg-foreground/30",
    },
    waiting: {
      label: "Scheduled",
      className: "border-primary/25 bg-primary/10 text-primary",
      dot: "bg-primary",
    },
    ready: {
      label: "Lobby open",
      className: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      dot: "bg-emerald-500",
    },
    ended: {
      label: "Ended",
      className: "border-border bg-muted/60 text-foreground/50",
      dot: "bg-foreground/30",
    },
    unscheduled: {
      label: "Ready to join",
      className: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      dot: "bg-emerald-500",
    },
  }[status];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${config.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function LobbySkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_420px] lg:gap-10 lg:py-14">
      <div className="space-y-5">
        <div className="interview-shimmer h-6 w-28 rounded-full" />
        <div className="interview-shimmer h-10 w-3/4 max-w-md rounded-xl" />
        <div className="interview-shimmer h-4 w-48 rounded-lg" />
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="interview-shimmer h-24 rounded-2xl" />
          ))}
        </div>
        <div className="interview-shimmer h-40 rounded-2xl" />
      </div>
      <div className="interview-shimmer h-[420px] rounded-3xl" />
    </div>
  );
}

function TimelineStep({
  title,
  time,
  active,
  done,
  last,
}: {
  title: string;
  time: string;
  active?: boolean;
  done?: boolean;
  last?: boolean;
}) {
  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      {!last && (
        <span
          aria-hidden
          className={`absolute left-[11px] top-6 h-[calc(100%-12px)] w-px ${
            done ? "bg-primary/40" : "bg-border"
          }`}
        />
      )}
      <span
        className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
          done
            ? "border-primary bg-primary text-primary-foreground"
            : active
              ? "border-primary bg-primary/10"
              : "border-border bg-surface"
        }`}
      >
        {done ? (
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <span
            className={`h-2 w-2 rounded-full ${active ? "bg-primary" : "bg-transparent"}`}
          />
        )}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p
          className={`text-sm font-medium ${
            active || done ? "text-foreground" : "text-foreground/45"
          }`}
        >
          {title}
        </p>
        <p className="mt-0.5 text-xs text-foreground/45">{time}</p>
      </div>
    </li>
  );
}

export function ZoomInterviewLobby({ token }: ZoomInterviewLobbyProps) {
  const [meta, setMeta] = useState<LobbyMeta | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [metaVersion, setMetaVersion] = useState(0);
  const [userName, setUserName] = useState("");
  const [joining, setJoining] = useState(false);
  const [inMeeting, setInMeeting] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const joinedOnce = useRef(false);

  const { hasPermission } = useSession();
  const canManageApps = hasPermission("applications.manage");
  const [adminInterview, setAdminInterview] = useState<AdminInterview | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadMeta() {
      try {
        const response = await fetch(`/api/zoom/interview/${token}`);
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.message || "Interview not found.");
        }
        if (!cancelled) {
          setMeta({
            topic: payload.topic,
            startTime: payload.startTime,
            durationMinutes: payload.durationMinutes,
            timezone: payload.timezone,
            zoomJoinUrl: payload.zoomJoinUrl || null,
            sdkConfigured: Boolean(payload.sdkConfigured),
            scheduleStatus: payload.scheduleStatus ?? "unscheduled",
            scheduleMessage:
              payload.scheduleMessage ||
              formatInterviewScheduleMessage(
                getInterviewScheduleState({
                  startTime: payload.startTime,
                  durationMinutes: payload.durationMinutes,
                }),
                payload.timezone,
              ),
            opensAt: payload.opensAt ?? null,
            startsAt: payload.startsAt ?? null,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setMetaError(
            error instanceof Error ? error.message : "Failed to load interview.",
          );
        }
      }
    }

    void loadMeta();
    return () => {
      cancelled = true;
    };
  }, [token, metaVersion]);

  useEffect(() => {
    if (!canManageApps) {
      setAdminInterview(null);
      return;
    }

    let cancelled = false;
    fetch(`/api/zoom/interviews/by-token/${token}`)
      .then(async (res) => {
        if (!res.ok) return null;
        const payload = await res.json();
        return (payload.interview as AdminInterview | undefined) ?? null;
      })
      .then((interview) => {
        if (!cancelled) setAdminInterview(interview);
      })
      .catch(() => {
        if (!cancelled) setAdminInterview(null);
      });

    return () => {
      cancelled = true;
    };
  }, [canManageApps, token, metaVersion]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const editingFormData = useMemo(() => {
    if (!adminInterview) return undefined;
    const { date, time } = adminInterview.startTime
      ? toLocalDateTimeParts(adminInterview.startTime)
      : { date: "", time: "" };
    return {
      topic: adminInterview.topic,
      date,
      time,
      durationMinutes: adminInterview.durationMinutes,
      timezone: adminInterview.timezone,
      jobId: adminInterview.jobId ?? "",
      candidateId: adminInterview.candidateId ?? "",
    } satisfies Partial<ScheduleInterviewFormData>;
  }, [adminInterview]);

  const handleUpdateInterview = async (data: ScheduleInterviewFormData) => {
    if (!adminInterview) return;
    setUpdating(true);
    setUpdateError(null);

    try {
      const localStart = new Date(`${data.date}T${data.time}`);
      if (Number.isNaN(localStart.getTime())) {
        throw new Error("Enter a valid date and start time.");
      }
      if (localStart.getTime() < Date.now() - 60_000) {
        throw new Error("Interview start time must be in the future.");
      }

      const response = await fetch(`/api/zoom/interviews/${adminInterview.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: data.topic.trim(),
          startTime: localStart.toISOString(),
          durationMinutes: data.durationMinutes,
          timezone: data.timezone.trim() || "UTC",
          jobId: data.jobId || null,
          candidateId: data.candidateId || null,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "Could not update interview.");
      }

      setEditOpen(false);
      setMetaVersion((v) => v + 1);
    } catch (error) {
      setUpdateError(
        error instanceof Error ? error.message : "Failed to update interview.",
      );
    } finally {
      setUpdating(false);
    }
  };

  const schedule = useMemo(() => {
    if (!meta) return null;
    return getInterviewScheduleState({
      startTime: meta.startTime,
      durationMinutes: meta.durationMinutes,
      now,
    });
  }, [meta, now]);

  const canJoin = schedule?.status === "ready" || schedule?.status === "unscheduled";
  const isWaiting = schedule?.status === "waiting";
  const isEnded = schedule?.status === "ended";
  const status: InterviewScheduleStatus | "loading" = !meta
    ? "loading"
    : (schedule?.status ?? "unscheduled");

  const scheduleMessage = useMemo(() => {
    if (!meta || !schedule) return meta?.scheduleMessage ?? "";
    return formatInterviewScheduleMessage(schedule, meta.timezone);
  }, [meta, schedule]);

  const dateParts = useMemo(() => {
    if (!schedule?.startsAt || !meta) return null;
    return getDateParts(schedule.startsAt, meta.timezone);
  }, [schedule?.startsAt, meta]);

  const opensLabel = useMemo(() => {
    if (!schedule?.opensAt || !meta) return null;
    return formatLobbyOpensLabel(schedule.opensAt, meta.timezone);
  }, [schedule?.opensAt, meta]);

  const countdownLabel = useMemo(() => {
    if (!isWaiting || !schedule?.opensAt) return null;
    return formatCountdown(schedule.opensAt, now);
  }, [isWaiting, schedule?.opensAt, now]);

  const startMeeting = useCallback(
    async (credentials: JoinPayload, name: string) => {
      const { joinZoomMeeting } = await import("@/lib/zoom-client");
      await joinZoomMeeting({
        ...credentials,
        userName: name,
        token,
        leaveUrl: `${window.location.origin}/interview/${token}?left=1`,
      });
    },
    [token],
  );

  const handleJoin = async (event: FormEvent) => {
    event.preventDefault();
    const name = userName.trim();
    if (!name) {
      setJoinError("Please enter your full name.");
      return;
    }
    if (!canJoin) {
      setJoinError(scheduleMessage || "This interview is not open yet.");
      return;
    }
    if (joinedOnce.current) return;

    setJoining(true);
    setJoinError(null);

    try {
      const response = await fetch(`/api/zoom/interview/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName: name, role: 0 }),
      });
      const payload = (await response.json()) as JoinPayload & {
        message?: string;
        zoomJoinUrl?: string;
      };

      if (!response.ok) {
        throw new Error(payload.message || "Could not prepare the interview room.");
      }

      setInMeeting(true);
      joinedOnce.current = true;
      await startMeeting(payload, name);
    } catch (error) {
      joinedOnce.current = false;
      setInMeeting(false);
      setJoinError(
        error instanceof Error
          ? error.message
          : "Failed to join the interview room.",
      );
    } finally {
      setJoining(false);
    }
  };

  if (metaError) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-16">
        <div className="animate-scale-in w-full max-w-md rounded-3xl border border-border bg-surface/90 p-8 text-center shadow-[0_24px_80px_-32px_rgba(var(--shadow-color),0.45)] backdrop-blur-sm sm:p-10">
          <div className="mx-auto grid h-14 w-14 place-content-center rounded-2xl bg-destructive/10 text-destructive">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="page-eyebrow mt-6">Interview</p>
          <h1 className="mt-2 text-xl font-semibold text-foreground">Link unavailable</h1>
          <p className="mt-3 text-sm leading-relaxed text-foreground/55">{metaError}</p>
          <p className="mt-6 text-xs text-foreground/40">
            If you believe this is a mistake, contact the recruiter who sent you this link.
          </p>
        </div>
      </div>
    );
  }

  if (!meta) {
    return <LobbySkeleton />;
  }

  const canEmbed = Boolean(meta.sdkConfigured);
  const zoomJoinUrl = canJoin ? meta.zoomJoinUrl : null;
  const lobbyDone = canJoin || isEnded;
  const interviewStarted =
    schedule?.status === "ready" &&
    schedule.startsAt &&
    now.getTime() >= schedule.startsAt.getTime();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      {!inMeeting ? (
        <>
          {canManageApps && adminInterview && (
            <div className="animate-fade-up mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-content-center rounded-lg bg-primary/15 text-primary">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    You&apos;re hosting this interview
                  </p>
                  <p className="text-xs text-foreground/55">
                    Update the title, date, or time — changes sync to Zoom automatically.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUpdateError(null);
                  setEditOpen(true);
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground/70 transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit meeting
              </button>
            </div>
          )}

          {updateError && (
            <p className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive">
              {updateError}
            </p>
          )}

          <div className="animate-fade-up grid gap-8 lg:grid-cols-[1fr_400px] lg:items-start lg:gap-10">
          {/* Left — meeting context */}
          <section className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={status} />
              {countdownLabel && (
                <span className="rounded-full border border-border bg-surface/80 px-3 py-1 text-xs font-medium text-foreground/55 backdrop-blur-sm">
                  Opens in {countdownLabel}
                </span>
              )}
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {meta.topic}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground/55">
              {scheduleMessage}
            </p>

            {dateParts && (
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border/70 bg-surface/80 p-4 backdrop-blur-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
                    Date
                  </p>
                  <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
                    {dateParts.day}
                  </p>
                  <p className="mt-0.5 text-sm text-foreground/55">
                    {dateParts.month} {dateParts.year}
                  </p>
                  <p className="mt-1 text-xs text-foreground/40">{dateParts.weekday}</p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-surface/80 p-4 backdrop-blur-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
                    Start time
                  </p>
                  <p className="mt-2 text-lg font-semibold text-foreground">{dateParts.time}</p>
                  <p className="mt-2 text-xs text-foreground/40">{meta.timezone}</p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-surface/80 p-4 backdrop-blur-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
                    Duration
                  </p>
                  <p className="mt-2 text-lg font-semibold text-foreground">
                    {meta.durationMinutes} min
                  </p>
                  <p className="mt-2 text-xs text-foreground/40">Video interview</p>
                </div>
              </div>
            )}

            <div className="mt-8 rounded-2xl border border-border/70 bg-surface/60 p-5 backdrop-blur-sm sm:p-6">
              <h2 className="text-sm font-semibold text-foreground">Interview timeline</h2>
              <ol className="mt-5">
                <TimelineStep
                  title="Lobby opens"
                  time={
                    schedule?.opensAt
                      ? formatInterviewDateTime(schedule.opensAt, meta.timezone)
                      : "10 minutes before start"
                  }
                  done={lobbyDone}
                  active={isWaiting}
                />
                <TimelineStep
                  title="Interview starts"
                  time={
                    schedule?.startsAt
                      ? formatInterviewDateTime(schedule.startsAt, meta.timezone)
                      : "Scheduled time"
                  }
                  done={Boolean(interviewStarted)}
                  active={canJoin && !interviewStarted}
                />
                <TimelineStep
                  title="Estimated end"
                  time={
                    schedule?.startsAt
                      ? formatInterviewDateTime(
                          new Date(
                            schedule.startsAt.getTime() +
                              meta.durationMinutes * 60_000,
                          ),
                          meta.timezone,
                        )
                      : `${meta.durationMinutes} minutes after start`
                  }
                  active={Boolean(interviewStarted)}
                  last
                />
              </ol>
            </div>

            <div className="mt-6 rounded-2xl border border-primary/15 bg-primary/5 p-5 sm:p-6">
              <h2 className="text-sm font-semibold text-foreground">Before you join</h2>
              <ul className="mt-4 space-y-3">
                {[
                  "Use a quiet space with stable internet.",
                  "Test your camera and microphone beforehand.",
                  "Keep your government ID handy if requested.",
                  "Join a few minutes early once the lobby opens.",
                ].map((tip) => (
                  <li key={tip} className="flex items-start gap-3 text-sm text-foreground/65">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-content-center rounded-full bg-primary/15 text-primary">
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Right — join card */}
          <aside className="lg:sticky lg:top-8">
            <div className="overflow-hidden rounded-3xl border border-border/70 bg-surface/90 shadow-[0_24px_80px_-32px_rgba(var(--shadow-color),0.5)] backdrop-blur-md">
              <div className="border-b border-border/60 bg-linear-to-br from-primary/10 via-surface to-surface px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-content-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Join the interview</p>
                    <p className="text-xs text-foreground/45">
                      {canJoin
                        ? "The lobby is open — enter your name to join."
                        : isWaiting
                          ? "Waiting for the lobby to open."
                          : isEnded
                            ? "This interview has ended."
                            : "Prepare to join when ready."}
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={(e) => void handleJoin(e)} className="space-y-5 p-6">
                {isWaiting && opensLabel && (
                  <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-4 text-center">
                    <p className="text-xs font-medium uppercase tracking-wider text-primary/80">
                      Lobby opens at
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {schedule?.opensAt
                        ? formatInterviewDateTime(schedule.opensAt, meta.timezone)
                        : opensLabel.replace("Lobby opens ", "")}
                    </p>
                    {countdownLabel && (
                      <p className="mt-2 text-xs text-foreground/45">
                        {countdownLabel} remaining
                      </p>
                    )}
                  </div>
                )}

                {canEmbed && canJoin && (
                  <div>
                    <label
                      htmlFor="candidate-name"
                      className="mb-1.5 block text-sm font-medium text-foreground/80"
                    >
                      Your full name
                    </label>
                    <input
                      id="candidate-name"
                      type="text"
                      autoComplete="name"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Jane Candidate"
                      disabled={joining}
                      className={inputClass}
                    />
                  </div>
                )}

                {joinError && (
                  <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                    {joinError}
                  </p>
                )}

                {!canEmbed && canJoin && (
                  <p className="rounded-xl border border-border bg-muted/30 px-3.5 py-3 text-sm text-foreground/65">
                    In-browser join needs a Zoom Meeting SDK app. Use the button below to open in Zoom.
                  </p>
                )}

                {canEmbed && canJoin && (
                  <button
                    type="submit"
                    disabled={joining}
                    className={`${btnPrimary} w-full py-3.5`}
                  >
                    {joining ? "Joining interview room…" : "Join interview room"}
                  </button>
                )}

                {isWaiting && (
                  <button
                    type="button"
                    disabled
                    className={`${btnPrimary} w-full py-3.5 opacity-55`}
                  >
                    {opensLabel ?? "Lobby opens soon"}
                  </button>
                )}

                {isEnded && (
                  <button
                    type="button"
                    disabled
                    className={`${btnSecondary} w-full py-3.5 opacity-55`}
                  >
                    Interview ended
                  </button>
                )}

                {zoomJoinUrl && (
                  <a
                    href={zoomJoinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`${canEmbed ? btnSecondary : btnPrimary} flex w-full items-center justify-center gap-2 py-3.5`}
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    {canEmbed ? "Open in Zoom instead" : "Open in Zoom"}
                  </a>
                )}

                <p className="text-center text-xs leading-relaxed text-foreground/40">
                  {isWaiting
                    ? "You’ll be able to join when the lobby opens."
                    : canEmbed
                      ? "No Zoom account required for in-browser join."
                      : "You’ll join in the Zoom app or zoom.us in a new tab."}
                </p>
              </form>
            </div>
          </aside>
          </div>
        </>
      ) : null}

      <div
        id="zmmtg-root"
        className={
          inMeeting
            ? "animate-fade-up relative mt-4 min-h-[75vh] overflow-hidden rounded-3xl border border-border bg-background shadow-lg"
            : "hidden"
        }
      />
      <div id="aria-notify-area" />

      {canManageApps && (
        <ScheduleInterviewModal
          open={editOpen}
          onClose={() => {
            if (!updating) {
              setEditOpen(false);
              setUpdateError(null);
            }
          }}
          onSubmit={handleUpdateInterview}
          isSubmitting={updating}
          mode="edit"
          initialData={editingFormData}
        />
      )}
    </div>
  );
}
