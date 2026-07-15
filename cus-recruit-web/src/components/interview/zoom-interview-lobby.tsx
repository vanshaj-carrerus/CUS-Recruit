"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

type LobbyMeta = {
  topic: string;
  startTime: string | null;
  durationMinutes: number;
  timezone: string;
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

function formatInterviewTime(iso: string | null, timezone: string) {
  if (!iso) return "Time to be confirmed";
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone || undefined,
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleString();
  }
}

export function ZoomInterviewLobby({ token }: ZoomInterviewLobbyProps) {
  const [meta, setMeta] = useState<LobbyMeta | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [joining, setJoining] = useState(false);
  const [inMeeting, setInMeeting] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const joinedOnce = useRef(false);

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
  }, [token]);

  const startMeeting = useCallback(
    async (credentials: JoinPayload, name: string) => {
      const { joinZoomMeeting } = await import("@/lib/zoom-client");
      await joinZoomMeeting({
        ...credentials,
        userName: name,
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
      };

      if (!response.ok) {
        throw new Error(payload.message || "Could not prepare the interview room.");
      }

      setInMeeting(true);
      joinedOnce.current = true;

      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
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
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-lg">
          <p className="page-eyebrow">Interview</p>
          <h1 className="mt-2 text-xl font-semibold text-foreground">
            Link unavailable
          </h1>
          <p className="mt-2 text-sm text-foreground/55">{metaError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      {!inMeeting && (
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-8 shadow-[0_24px_80px_-32px_rgba(var(--shadow-color),0.55)] sm:p-10">
            <p className="page-eyebrow">Interview Lobby</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {meta?.topic ?? "Loading interview…"}
            </h1>
            {meta && (
              <p className="mt-2 text-sm text-foreground/55">
                {formatInterviewTime(meta.startTime, meta.timezone)}
                {meta.durationMinutes ? ` · ${meta.durationMinutes} min` : ""}
              </p>
            )}

            <form onSubmit={(e) => void handleJoin(e)} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="candidate-name"
                  className="mb-1.5 block text-sm font-medium text-foreground/80"
                >
                  Enter your full name
                </label>
                <input
                  id="candidate-name"
                  type="text"
                  autoComplete="name"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Jane Candidate"
                  disabled={joining || !meta}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-foreground/35 focus:border-primary focus:ring-2 focus:ring-(--ring) disabled:opacity-60"
                />
              </div>

              {joinError && (
                <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {joinError}
                </p>
              )}

              <button
                type="submit"
                disabled={joining || !meta}
                className="btn-primary w-full justify-center py-3 text-sm disabled:opacity-60"
              >
                {joining ? "Joining interview room…" : "Join Interview Room"}
              </button>

              <p className="text-center text-xs text-foreground/40">
                No Zoom account required. You will join as a guest inside this
                page.
              </p>
            </form>
          </div>
        </div>
      )}

      <div
        id="zmmtg-root"
        className={
          inMeeting
            ? "relative min-h-[75vh] overflow-hidden rounded-2xl border border-border bg-background"
            : "hidden"
        }
      />
      <div id="aria-notify-area" />
    </div>
  );
}
