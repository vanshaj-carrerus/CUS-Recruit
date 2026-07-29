"use client";

import { useCallback, useState } from "react";

import type { ScheduleInterviewFormData } from "@/components/dashboard/schedule-interview-modal";

export type CreatedInterview = { topic: string; joinUrl: string };

/**
 * Drives the "schedule a meeting with this candidate" flow shared by the candidate
 * detail modal and the full candidate profile page: dialog state, the Zoom lobby
 * creation request, and the resulting join link.
 */
export function useInterviewScheduler(candidateId?: string) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<CreatedInterview | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const reset = useCallback(() => {
    setIsOpen(false);
    setIsCreating(false);
    setError("");
    setCreated(null);
    setLinkCopied(false);
  }, []);

  const open = useCallback(() => {
    setError("");
    setCreated(null);
    setLinkCopied(false);
    setIsOpen(true);
  }, []);

  // Memoized: ScheduleInterviewModal re-seeds its form whenever this prop's identity
  // changes, which would discard whatever the recruiter has typed.
  const close = useCallback(() => {
    setIsOpen((wasOpen) => (isCreating ? wasOpen : false));
  }, [isCreating]);

  const submit = useCallback(
    async (data: ScheduleInterviewFormData) => {
      setIsCreating(true);
      setError("");
      setLinkCopied(false);

      try {
        const localStart = new Date(`${data.date}T${data.time}`);
        if (Number.isNaN(localStart.getTime())) {
          throw new Error("Enter a valid date and start time.");
        }
        if (localStart.getTime() < Date.now() - 60_000) {
          throw new Error("Interview start time must be in the future.");
        }

        const response = await fetch("/api/zoom/create-interview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: data.topic.trim(),
            startTime: localStart.toISOString(),
            durationMinutes: data.durationMinutes,
            timezone: data.timezone.trim() || "UTC",
            agenda: data.agenda.trim() || undefined,
            jobId: data.jobId || undefined,
            candidateId: data.candidateId || candidateId,
          }),
        });

        const payload = (await response.json()) as {
          candidateJoinUrl?: string;
          candidateJoinPath?: string;
          message?: string;
        };

        if (!response.ok) {
          throw new Error(payload.message || "Could not create the interview.");
        }

        const joinUrl =
          payload.candidateJoinUrl ||
          (payload.candidateJoinPath
            ? `${window.location.origin}${payload.candidateJoinPath}`
            : "");

        setCreated({ topic: data.topic.trim(), joinUrl });
        setIsOpen(false);

        if (joinUrl && navigator.clipboard) {
          await navigator.clipboard.writeText(joinUrl).catch(() => undefined);
          setLinkCopied(true);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to create the interview.",
        );
      } finally {
        setIsCreating(false);
      }
    },
    [candidateId],
  );

  return { isOpen, isCreating, error, created, linkCopied, open, close, submit, reset };
}
