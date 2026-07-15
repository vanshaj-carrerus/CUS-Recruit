"use client";

import { useEffect, useRef } from "react";

export const CANDIDATES_CHANGED_EVENT = "cus-recruit:candidates-changed";
export const CANDIDATES_SYNC_CHANNEL = "cus-recruit-sync";

/** Subscribe to live candidate updates from extension / other tabs. */
export function subscribeCandidatesChanged(onChanged: () => void) {
  const handleEvent = () => onChanged();

  window.addEventListener(CANDIDATES_CHANGED_EVENT, handleEvent);

  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(CANDIDATES_SYNC_CHANNEL);
    channel.onmessage = (event) => {
      const data = event.data as { type?: string } | null;
      if (data?.type === "candidates-changed") onChanged();
    };
  } catch {
    // BroadcastChannel unavailable
  }

  return () => {
    window.removeEventListener(CANDIDATES_CHANGED_EVENT, handleEvent);
    channel?.close();
  };
}

/**
 * Keep dashboards in sync with DB:
 * - instant refresh via extension custom events
 * - revision poll every 2s so extension edits still sync even if events miss
 */
export function useCandidatesLiveSync(reload: () => void) {
  const reloadRef = useRef(reload);
  const revisionRef = useRef<string | null>(null);

  useEffect(() => {
    reloadRef.current = reload;
  }, [reload]);

  useEffect(() => {
    let cancelled = false;

    const pull = () => {
      if (!cancelled) reloadRef.current();
    };

    const unsubscribe = subscribeCandidatesChanged(pull);

    const checkRevision = async () => {
      try {
        const res = await fetch("/api/candidates/revision", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { revision?: string };
        if (!data.revision) return;
        if (revisionRef.current === null) {
          revisionRef.current = data.revision;
          return;
        }
        if (revisionRef.current !== data.revision) {
          revisionRef.current = data.revision;
          pull();
        }
      } catch {
        // ignore network blips
      }
    };

    void checkRevision();
    const poll = window.setInterval(() => {
      void checkRevision();
    }, 2000);

    return () => {
      cancelled = true;
      unsubscribe();
      window.clearInterval(poll);
    };
  }, []);
}
