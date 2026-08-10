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
    description: "Top 5 candidates by match score across open roles.",
    span: "half",
  },
  "daily-schedule": {
    id: "daily-schedule",
    title: "Daily Schedule",
    description: "Up to 3 soonest upcoming interviews.",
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
  "pipeline-funnel": {
    id: "pipeline-funnel",
    title: "Hiring Funnel",
    description: "Conversion across every stage of your pipeline.",
    span: "full",
  },
  "stale-candidates": {
    id: "stale-candidates",
    title: "Needs Follow-Up",
    description: "Candidates waiting the longest for a response.",
    span: "half",
  },
  "top-jobs": {
    id: "top-jobs",
    title: "Top Performing Jobs",
    description: "Your roles ranked by applicant volume.",
    span: "half",
  },
  "trending-tags": {
    id: "trending-tags",
    title: "Trending Skills",
    description: "Most common skills across current applicants.",
    span: "half",
  },
  "team-snapshot": {
    id: "team-snapshot",
    title: "Team Snapshot",
    description: "Headcount and pending invites at a glance.",
    span: "quarter",
  },
  "my-todos": {
    id: "my-todos",
    title: "My To-Dos",
    description: "A personal scratchpad only you can see.",
    span: "quarter",
  },
  "quick-actions": {
    id: "quick-actions",
    title: "Quick Actions",
    description: "Jump straight into your most common tasks.",
    span: "quarter",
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
    case "pipeline-funnel":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18l-7 9v6l-4 2v-8L3 4z" />
        </svg>
      );
    case "stale-candidates":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.007v.008H12v-.008zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case "top-jobs":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.006 0H9.497m5.006 0a1.5 1.5 0 001.5-1.5v-1.5a1.5 1.5 0 00-1.5-1.5h-.75V4.5a1.5 1.5 0 00-1.5-1.5h-1.5a1.5 1.5 0 00-1.5 1.5v6.75h-.75a1.5 1.5 0 00-1.5 1.5v1.5a1.5 1.5 0 001.5 1.5" />
        </svg>
      );
    case "trending-tags":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
        </svg>
      );
    case "team-snapshot":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
        </svg>
      );
    case "my-todos":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case "quick-actions":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h.007v.008H3.75V6.75zm0 5.25h.007v.008H3.75v-.008zm0 5.25h.007v.008H3.75v-.008zm4.5-10.5h11.25M8.25 12h11.25m-11.25 5.25h11.25" />
        </svg>
      );
    default:
      return null;
  }
}
