"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export const DASHBOARD_WIDGET_IDS = [
  "kpi-jobs",
  "kpi-applications",
  "kpi-interviews",
  "kpi-time-to-hire",
  "application-feed",
  "daily-schedule",
  "agent-status",
  "boost-roles",
] as const;

export type DashboardWidgetId = (typeof DASHBOARD_WIDGET_IDS)[number];

export const DEFAULT_WIDGET_ORDER: DashboardWidgetId[] = [...DASHBOARD_WIDGET_IDS];

type LayoutState = {
  order: DashboardWidgetId[];
  hidden: DashboardWidgetId[];
};

const DEFAULT_STATE: LayoutState = {
  order: DEFAULT_WIDGET_ORDER,
  hidden: [],
};

function isWidgetId(value: unknown): value is DashboardWidgetId {
  return typeof value === "string" && (DASHBOARD_WIDGET_IDS as readonly string[]).includes(value);
}

function sanitize(raw: unknown): LayoutState {
  if (!raw || typeof raw !== "object") return DEFAULT_STATE;
  const source = raw as { order?: unknown; hidden?: unknown };
  const rawOrder = Array.isArray(source.order) ? source.order.filter(isWidgetId) : [];
  const order = [...rawOrder];
  for (const id of DEFAULT_WIDGET_ORDER) {
    if (!order.includes(id)) order.push(id);
  }
  const hidden = Array.isArray(source.hidden) ? source.hidden.filter(isWidgetId) : [];
  return { order, hidden: hidden.filter((id) => order.includes(id)) };
}

function storageKey(userId: string | undefined) {
  return `cus-recruit:dashboard-layout:${userId ?? "guest"}`;
}

export function useDashboardLayout(userId: string | undefined) {
  const [layout, setLayout] = useState<LayoutState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(false);
    if (typeof window === "undefined") {
      setLayout(DEFAULT_STATE);
      setReady(true);
      return;
    }
    try {
      const raw = window.localStorage.getItem(storageKey(userId));
      setLayout(raw ? sanitize(JSON.parse(raw)) : DEFAULT_STATE);
    } catch {
      setLayout(DEFAULT_STATE);
    } finally {
      setReady(true);
    }
  }, [userId]);

  const persist = useCallback(
    (next: LayoutState) => {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.setItem(storageKey(userId), JSON.stringify(next));
      } catch {
        // ignore quota / privacy-mode errors
      }
    },
    [userId],
  );

  const update = useCallback(
    (updater: (prev: LayoutState) => LayoutState) => {
      setLayout((prev) => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const reorderVisible = useCallback(
    (nextVisibleOrder: DashboardWidgetId[]) => {
      update((prev) => {
        const hiddenIds = prev.hidden;
        const merged = [...nextVisibleOrder, ...prev.order.filter((id) => hiddenIds.includes(id))];
        return { order: merged, hidden: hiddenIds };
      });
    },
    [update],
  );

  const hideWidget = useCallback(
    (id: DashboardWidgetId) => {
      update((prev) => ({
        order: prev.order,
        hidden: prev.hidden.includes(id) ? prev.hidden : [...prev.hidden, id],
      }));
    },
    [update],
  );

  const showWidget = useCallback(
    (id: DashboardWidgetId) => {
      update((prev) => ({
        order: prev.order.includes(id) ? prev.order : [...prev.order, id],
        hidden: prev.hidden.filter((w) => w !== id),
      }));
    },
    [update],
  );

  const resetLayout = useCallback(() => {
    update(() => DEFAULT_STATE);
  }, [update]);

  const visibleOrder = useMemo(
    () => layout.order.filter((id) => !layout.hidden.includes(id)),
    [layout],
  );

  const hiddenWidgets = useMemo(
    () => DEFAULT_WIDGET_ORDER.filter((id) => layout.hidden.includes(id)),
    [layout.hidden],
  );

  return {
    ready,
    visibleOrder,
    hiddenWidgets,
    reorderVisible,
    hideWidget,
    showWidget,
    resetLayout,
  };
}
