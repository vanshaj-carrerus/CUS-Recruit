/** Minutes before start time when the lobby opens for joining. */
export const INTERVIEW_JOIN_EARLY_MINUTES = 10;

/** Minutes after scheduled end when the lobby stays open. */
export const INTERVIEW_END_GRACE_MINUTES = 30;

export type InterviewScheduleStatus =
  | "unscheduled"
  | "waiting"
  | "ready"
  | "ended";

export interface InterviewScheduleState {
  status: InterviewScheduleStatus;
  startsAt: Date | null;
  endsAt: Date | null;
  opensAt: Date | null;
  minutesUntilOpen: number | null;
  minutesUntilStart: number | null;
}

export function parseInterviewStartTime(
  startTime: string | Date | null | undefined,
): Date | null {
  if (!startTime) return null;
  const parsed = startTime instanceof Date ? startTime : new Date(startTime);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function getInterviewScheduleState({
  startTime,
  durationMinutes = 60,
  now = new Date(),
  joinEarlyMinutes = INTERVIEW_JOIN_EARLY_MINUTES,
  endGraceMinutes = INTERVIEW_END_GRACE_MINUTES,
}: {
  startTime: string | Date | null | undefined;
  durationMinutes?: number;
  now?: Date;
  joinEarlyMinutes?: number;
  endGraceMinutes?: number;
}): InterviewScheduleState {
  const startsAt = parseInterviewStartTime(startTime);

  if (!startsAt) {
    return {
      status: "unscheduled",
      startsAt: null,
      endsAt: null,
      opensAt: null,
      minutesUntilOpen: null,
      minutesUntilStart: null,
    };
  }

  const durationMs = Math.max(durationMinutes, 1) * 60 * 1000;
  const opensAt = new Date(
    startsAt.getTime() - joinEarlyMinutes * 60 * 1000,
  );
  const endsAt = new Date(
    startsAt.getTime() + durationMs + endGraceMinutes * 60 * 1000,
  );
  const nowMs = now.getTime();

  const minutesUntilOpen = Math.max(
    0,
    Math.ceil((opensAt.getTime() - nowMs) / 60_000),
  );
  const minutesUntilStart = Math.max(
    0,
    Math.ceil((startsAt.getTime() - nowMs) / 60_000),
  );

  if (nowMs < opensAt.getTime()) {
    return {
      status: "waiting",
      startsAt,
      endsAt,
      opensAt,
      minutesUntilOpen,
      minutesUntilStart,
    };
  }

  if (nowMs > endsAt.getTime()) {
    return {
      status: "ended",
      startsAt,
      endsAt,
      opensAt,
      minutesUntilOpen: 0,
      minutesUntilStart: 0,
    };
  }

  return {
    status: "ready",
    startsAt,
    endsAt,
    opensAt,
    minutesUntilOpen: 0,
    minutesUntilStart: Math.max(
      0,
      Math.ceil((startsAt.getTime() - nowMs) / 60_000),
    ),
  };
}

export function formatInterviewScheduleMessage(
  state: InterviewScheduleState,
  timezone: string,
): string {
  if (!state.startsAt) return "Time to be confirmed";

  const formatted = formatInterviewDateTime(state.startsAt, timezone);

  switch (state.status) {
    case "waiting":
      if (state.minutesUntilOpen !== null && state.minutesUntilOpen > 60) {
        return `Scheduled for ${formatted}. The lobby opens ${INTERVIEW_JOIN_EARLY_MINUTES} minutes before start.`;
      }
      if (state.minutesUntilOpen === 1) {
        return `Scheduled for ${formatted}. The lobby opens in about 1 minute.`;
      }
      if (state.minutesUntilOpen && state.minutesUntilOpen > 0) {
        return `Scheduled for ${formatted}. The lobby opens in about ${state.minutesUntilOpen} minutes.`;
      }
      return `Scheduled for ${formatted}.`;
    case "ready":
      if (state.minutesUntilStart && state.minutesUntilStart > 0) {
        return `Starts at ${formatted} (in about ${state.minutesUntilStart} min). You can join the waiting room now.`;
      }
      return `Interview in progress · scheduled for ${formatted}`;
    case "ended":
      return `This interview was scheduled for ${formatted} and has ended.`;
    default:
      return formatted;
  }
}

export function formatInterviewDateTime(
  date: Date,
  timezone: string,
): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone || undefined,
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

export function formatLobbyOpensLabel(
  opensAt: Date | null,
  timezone: string,
): string {
  if (!opensAt) return "Lobby opens soon";
  return `Lobby opens ${formatInterviewDateTime(opensAt, timezone)}`;
}

/** Splits an ISO datetime into the local `<input type="date">` / `<input type="time">` value pair. */
export function toLocalDateTimeParts(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

/** Zoom expects local wall time + timezone, not UTC with Z suffix. */
export function formatZoomLocalStartTime(date: Date, timezone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "00";

  const year = get("year");
  const month = get("month");
  const day = get("day");
  let hour = get("hour");
  if (hour === "24") hour = "00";

  return `${year}-${month}-${day}T${hour}:${get("minute")}:${get("second")}`;
}
