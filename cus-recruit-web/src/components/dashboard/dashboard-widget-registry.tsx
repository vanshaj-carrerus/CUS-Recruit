import type { DashboardWidgetId } from "@/hooks/use-dashboard-layout";

export type WidgetSpan = "quarter" | "half" | "full";

export type WidgetMeta = {
  id: DashboardWidgetId;
  title: string;
  description: string;
  span: WidgetSpan;
};

export const WIDGET_REGISTRY: Record<DashboardWidgetId, WidgetMeta> = {
  "kpi-jobs": {
    id: "kpi-jobs",
    title: "Total Active Jobs",
    description: "Published roles currently open.",
    span: "quarter",
  },
  "kpi-applications": {
    id: "kpi-applications",
    title: "Active Applications",
    description: "Candidates currently in your pipeline.",
    span: "quarter",
  },
  "kpi-interviews": {
    id: "kpi-interviews",
    title: "Upcoming Interviews",
    description: "Interviews scheduled in the next 48 hours.",
    span: "quarter",
  },
  "kpi-time-to-hire": {
    id: "kpi-time-to-hire",
    title: "Avg Time-To-Hire",
    description: "Average days from application to hire.",
    span: "quarter",
  },
  "application-feed": {
    id: "application-feed",
    title: "Application Feed",
    description: "Latest candidates across all open roles.",
    span: "half",
  },
  "daily-schedule": {
    id: "daily-schedule",
    title: "Daily Schedule",
    description: "Your upcoming interviews, day by day.",
    span: "half",
  },
  "agent-status": {
    id: "agent-status",
    title: "Agent Engine Status",
    description: "Live activity log from your sourcing agent.",
    span: "half",
  },
  "boost-roles": {
    id: "boost-roles",
    title: "Boost Active Roles",
    description: "Shortcut to auto-source candidates.",
    span: "half",
  },
};

export function widgetIcon(id: DashboardWidgetId) {
  const common = "h-4 w-4";
  switch (id) {
    case "kpi-jobs":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      );
    case "kpi-applications":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    case "kpi-interviews":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    case "kpi-time-to-hire":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case "application-feed":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h7" />
        </svg>
      );
    case "daily-schedule":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    case "agent-status":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
        </svg>
      );
    case "boost-roles":
      return (
        <svg className={common} fill="currentColor" viewBox="0 0 24 24">
          <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
        </svg>
      );
    default:
      return null;
  }
}
