"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { useSession } from "@/hooks/use-session";
import type { Permission } from "@/lib/permissions";
import { PIPELINE_STAGES } from "@/lib/stages";

type SidebarItem = {
  label: string;
  href: string;
  icon: ReactNode;
  description?: string;
};

type SidebarSection = {
  title: string;
  items: SidebarItem[];
};

type SidebarContext = {
  key: string;
  title: string;
  subtitle: string;
  sections: SidebarSection[];
  tip?: { emoji: string; title: string; body: string };
  cta?: { label: string; href: string };
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function resolveContext(pathname: string): string {
  if (pathname === "/dashboard") return "dashboard";
  if (pathname.startsWith("/dashboard/applications")) return "applications";
  if (pathname.match(/^\/dashboard\/candidates\/[^/]+/)) return "candidate-detail";
  if (pathname.startsWith("/dashboard/candidates")) return "candidates";
  if (pathname === "/dashboard/jobs/new") return "jobs-new";
  if (pathname.match(/^\/dashboard\/jobs\/[^/]+\/edit/)) return "job-edit";
  if (pathname.match(/^\/dashboard\/jobs\/[^/]+\/analytics/)) return "job-analytics";
  if (pathname.match(/^\/dashboard\/jobs\/[^/]+/)) return "job-detail";
  if (pathname.startsWith("/dashboard/jobs")) return "jobs";
  if (pathname.startsWith("/dashboard/analytics")) return "analytics";
  if (pathname.startsWith("/dashboard/team")) return "team";
  if (pathname.startsWith("/dashboard/settings")) return "settings";
  if (pathname.startsWith("/dashboard/career-site")) return "career-site";
  return "default";
}

const STAGE_DOT_COLORS: Record<string, string> = {
  applied: "bg-sky-500",
  screening: "bg-orange-500",
  interview: "bg-violet-500",
  offered: "bg-amber-500",
  hired: "bg-emerald-500",
};

const stageIcon = (stageKey: string) => (
  <span className={`h-2 w-2 rounded-full ${STAGE_DOT_COLORS[stageKey] ?? "bg-foreground/30"}`} />
);

function buildContext(
  key: string,
  permissions: Permission[],
  userName?: string,
  isTenantAdmin = false,
): SidebarContext | null {
  const canJobs = permissions.includes("jobs.manage");
  const canApps = permissions.includes("applications.manage");
  const canTeam = permissions.includes("team.manage");
  const canCareer = permissions.includes("career_site.manage");
  const firstName = userName?.split(" ")[0] ?? "there";

  const settingsItems: SidebarItem[] = [
    {
      label: "Appearance",
      href: "/dashboard/settings",
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
      ),
    },
    ...(isTenantAdmin
      ? [
          {
            label: "Templates",
            href: "/dashboard/settings/templates",
            icon: (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            ),
          },
        ]
      : []),
    ...(canCareer
      ? [
          {
            label: "Career site",
            href: "/dashboard/career-site",
            icon: (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
            ),
          },
        ]
      : []),
    ...(canTeam
      ? [
          {
            label: "Team",
            href: "/dashboard/team",
            icon: (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ),
          },
        ]
      : []),
  ];

  const contexts: Record<string, SidebarContext | null> = {
    dashboard: {
      key: "dashboard",
      title: `${getGreeting()}, ${firstName}`,
      subtitle: "Here's what's happening with your hiring today.",
      sections: [
        {
          title: "Quick actions",
          items: [
            ...(canApps
              ? [
                  {
                    label: "Review applications",
                    href: "/dashboard/applications",
                    description: "See who's in your pipeline",
                    icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    ),
                  },
                ]
              : []),
            ...(canJobs
              ? [
                  {
                    label: "Post a new role",
                    href: "/dashboard/jobs/new",
                    description: "Open a position in minutes",
                    icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                    ),
                  },
                ]
              : []),
            ...(canApps
              ? [
                  {
                    label: "Browse candidates",
                    href: "/dashboard/candidates",
                    description: "Your full talent pool",
                    icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    ),
                  },
                ]
              : []),
          ],
        },
        {
          title: "Shortcuts",
          items: [
            ...(canJobs || canApps
              ? [
                  {
                    label: "Analytics",
                    href: "/dashboard/analytics",
                    icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                    ),
                  },
                ]
              : []),
            ...(canTeam
              ? [
                  {
                    label: "Team",
                    href: "/dashboard/team",
                    icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    ),
                  },
                ]
              : []),
            ...(canCareer
              ? [
                  {
                    label: "Career site",
                    href: "/dashboard/career-site",
                    icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                      </svg>
                    ),
                  },
                ]
              : []),
          ],
        },
      ],
      tip: {
        emoji: "💡",
        title: "Hiring tip",
        body: "Respond to strong candidates within 48 hours — top talent often has multiple offers on the table.",
      },
    },

    applications: {
      key: "applications",
      title: "Pipeline board",
      subtitle: "Drag candidates between stages as you review them.",
      sections: [
        {
          title: "Stages",
          items: PIPELINE_STAGES.map((stage) => ({
            label: stage.label,
            href: "/dashboard/applications",
            icon: stageIcon(stage.key),
          })),
        },
        {
          title: "Related",
          items: [
            {
              label: "All candidates",
              href: "/dashboard/candidates",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              ),
            },
            ...(canJobs
              ? [
                  {
                    label: "Manage jobs",
                    href: "/dashboard/jobs",
                    icon: (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    ),
                  },
                ]
              : []),
          ],
        },
      ],
      tip: {
        emoji: "⚡",
        title: "Move fast",
        body: "Candidates in screening for more than 5 days are 3× more likely to drop off. Keep momentum!",
      },
      ...(canApps
        ? { cta: { label: "Add candidate", href: "/dashboard/applications" } }
        : {}),
    },

    candidates: {
      key: "candidates",
      title: "Talent pool",
      subtitle: "Everyone who's applied or been added by your team.",
      sections: [
        {
          title: "Filter by stage",
          items: [
            { label: "All stages", href: "/dashboard/candidates", icon: stageIcon("all") },
            ...PIPELINE_STAGES.map((stage) => ({
              label: stage.label,
              href: "/dashboard/candidates",
              icon: stageIcon(stage.key),
            })),
          ],
        },
        {
          title: "Views",
          items: [
            {
              label: "Pipeline board",
              href: "/dashboard/applications",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                </svg>
              ),
            },
            {
              label: "Analytics",
              href: "/dashboard/analytics?tab=pipeline",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              ),
            },
          ],
        },
      ],
      tip: {
        emoji: "🎯",
        title: "Quality over quantity",
        body: "Focus on candidates with strong match scores and relevant tags — they'll move through your pipeline faster.",
      },
    },

    "candidate-detail": {
      key: "candidate-detail",
      title: "Candidate profile",
      subtitle: "Review details, notes, and next steps.",
      sections: [
        {
          title: "Navigation",
          items: [
            {
              label: "← Back to candidates",
              href: "/dashboard/candidates",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              ),
            },
            {
              label: "Pipeline board",
              href: "/dashboard/applications",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
                </svg>
              ),
            },
          ],
        },
      ],
      tip: {
        emoji: "📝",
        title: "Before you decide",
        body: "Check the resume, match score, and stage history. A quick note here helps your whole team stay aligned.",
      },
    },

    jobs: {
      key: "jobs",
      title: "Open roles",
      subtitle: "Manage job postings and track how each role is performing.",
      sections: [
        {
          title: "Status",
          items: [
            {
              label: "All roles",
              href: "/dashboard/jobs",
              icon: <span className="h-2 w-2 rounded-full bg-foreground/30" />,
            },
            {
              label: "Published",
              href: "/dashboard/jobs",
              icon: <span className="h-2 w-2 rounded-full bg-emerald-400" />,
            },
            {
              label: "Drafts",
              href: "/dashboard/jobs",
              icon: <span className="h-2 w-2 rounded-full bg-amber-400" />,
            },
          ],
        },
        {
          title: "Resources",
          items: [
            {
              label: "Applications",
              href: "/dashboard/applications",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              ),
            },
            {
              label: "Role analytics",
              href: "/dashboard/analytics?tab=jobs",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              ),
            },
          ],
        },
      ],
      tip: {
        emoji: "✨",
        title: "Great job posts win",
        body: "Roles with clear requirements and 3–5 skill tags get 40% more qualified applicants on average.",
      },
      ...(canJobs ? { cta: { label: "Post new role", href: "/dashboard/jobs/new" } } : {}),
    },

    "jobs-new": {
      key: "jobs-new",
      title: "New role",
      subtitle: "Set up your job posting — you can always edit later.",
      sections: [
        {
          title: "Navigation",
          items: [
            {
              label: "← Back to jobs",
              href: "/dashboard/jobs",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              ),
            },
          ],
        },
        {
          title: "Checklist",
          items: [
            {
              label: "Clear job title",
              href: "/dashboard/jobs/new",
              icon: <span className="text-xs">1</span>,
            },
            {
              label: "Requirements & tags",
              href: "/dashboard/jobs/new",
              icon: <span className="text-xs">2</span>,
            },
            {
              label: "Publish to career site",
              href: "/dashboard/jobs/new",
              icon: <span className="text-xs">3</span>,
            },
          ],
        },
      ],
      tip: {
        emoji: "🚀",
        title: "Ready to launch?",
        body: "Save as draft first if you're not ready to publish — you can preview on your career site anytime.",
      },
    },

    "job-detail": {
      key: "job-detail",
      title: "Role applications",
      subtitle: "Candidates applying to this specific position.",
      sections: [
        {
          title: "Navigation",
          items: [
            {
              label: "← All jobs",
              href: "/dashboard/jobs",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              ),
            },
            {
              label: "All applications",
              href: "/dashboard/applications",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
                </svg>
              ),
            },
          ],
        },
      ],
      tip: {
        emoji: "🔍",
        title: "Role-specific view",
        body: "You're seeing only candidates for this role. Switch to the full pipeline board to compare across all openings.",
      },
    },

    "job-edit": {
      key: "job-edit",
      title: "Edit role",
      subtitle: "Update job details, requirements, and visibility.",
      sections: [
        {
          title: "Navigation",
          items: [
            {
              label: "← Back to jobs",
              href: "/dashboard/jobs",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              ),
            },
          ],
        },
      ],
      tip: {
        emoji: "💾",
        title: "Auto-saved",
        body: "Changes are saved as you go. Unpublish the role if you need to make major edits without receiving new applications.",
      },
    },

    "job-analytics": {
      key: "job-analytics",
      title: "Role analytics",
      subtitle: "How this position is performing in your pipeline.",
      sections: [
        {
          title: "Navigation",
          items: [
            {
              label: "← Back to jobs",
              href: "/dashboard/jobs",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              ),
            },
            {
              label: "All analytics",
              href: "/dashboard/analytics",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              ),
            },
          ],
        },
      ],
      tip: {
        emoji: "📊",
        title: "Read the funnel",
        body: "A drop-off between screening and interview often means your job description and the role don't quite match.",
      },
    },

    analytics: {
      key: "analytics",
      title: "Insights hub",
      subtitle: "Track hiring velocity, pipeline health, and team activity.",
      sections: [
        {
          title: "Key reports",
          items: [
            {
              label: "Overview",
              href: "/dashboard/analytics?tab=overview",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              ),
            },
            {
              label: "Pipeline",
              href: "/dashboard/analytics?tab=pipeline&report=pipeline",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              ),
            },
            {
              label: "Hires",
              href: "/dashboard/analytics?tab=pipeline&report=hires",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              ),
            },
            {
              label: "Conversion",
              href: "/dashboard/analytics?tab=pipeline&report=conversion",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              ),
            },
          ],
        },
      ],
      tip: {
        emoji: "📈",
        title: "Benchmark yourself",
        body: "Industry average time-to-hire is ~22 days. Use conversion reports to find where candidates are getting stuck.",
      },
    },

    team: {
      key: "team",
      title: "Your team",
      subtitle: "Invite colleagues and manage who can do what.",
      sections: [
        {
          title: "Access levels",
          items: [
            {
              label: "Company admin",
              href: "/dashboard/team",
              description: "Full access to everything",
              icon: <span className="h-2 w-2 rounded-full bg-primary" />,
            },
            {
              label: "Employee",
              href: "/dashboard/team",
              description: "Custom permissions",
              icon: <span className="h-2 w-2 rounded-full bg-sky-400" />,
            },
          ],
        },
        {
          title: "Permissions",
          items: [
            {
              label: "Jobs & roles",
              href: "/dashboard/team",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              ),
            },
            {
              label: "Applications",
              href: "/dashboard/team",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              ),
            },
            {
              label: "Career site",
              href: "/dashboard/team",
              icon: (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
              ),
            },
          ],
        },
      ],
      tip: {
        emoji: "🤝",
        title: "Collaborate better",
        body: "Give hiring managers applications access so they can review candidates without waiting on you.",
      },
    },

    settings: {
      key: "settings",
      title: "Settings",
      subtitle: "Customize your workspace and preferences.",
      sections: [
        {
          title: "Sections",
          items: settingsItems,
        },
      ],
      tip: {
        emoji: "🎨",
        title: "Make it yours",
        body: "Switch between light and dark mode to match your preference. Your career site has its own branding.",
      },
    },

    "career-site": null,
    default: {
      key: "default",
      title: "Workspace",
      subtitle: "Navigate using the header menu above.",
      sections: [],
      tip: {
        emoji: "👋",
        title: "Need help?",
        body: "Use the search bar (⌘K) to quickly find jobs, candidates, and pages.",
      },
    },
  };

  return contexts[key] ?? contexts.default;
}

export function ContextualSidebar({
  permissions,
}: {
  permissions: Permission[];
}) {
  const pathname = usePathname();
  const { user, tenant } = useSession();
  const contextKey = resolveContext(pathname);
  const isTenantAdmin = user?.role === "tenant_admin";
  const context = buildContext(
    contextKey,
    permissions,
    user?.name,
    isTenantAdmin,
  );

  if (!context || contextKey === "career-site") return null;

  return (
    <aside className="sticky top-0 z-30 hidden h-dvh w-60 shrink-0 flex-col self-start overflow-hidden border-r border-border bg-background lg:flex">
      <div className="flex shrink-0 items-center border-b border-border px-5 py-3">
        <Link href="/dashboard" className="flex min-w-0 flex-col items-start gap-1">
          {tenant?.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={tenant.logoUrl}
              alt={`${tenant.name ?? "Company"} logo`}
              className="h-8 w-auto max-w-[140px] object-contain"
            />
          ) : (
            <span className="text-sm font-bold text-primary">
              {(tenant?.name ?? "C").trim().charAt(0).toUpperCase()}
            </span>
          )}
          <p className="truncate text-[11px] font-medium text-primary/80">
            Hiring workspace
          </p>
        </Link>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
        <div className="shrink-0 border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold leading-snug text-foreground">
            {context.title}
          </h2>
          <p className="mt-1 text-[12px] leading-relaxed text-foreground/45">
            {context.subtitle}
          </p>
        </div>

        {context.sections.map((section) => (
          <div key={section.title} className="px-3 py-3">
            <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/30">
              {section.title}
            </p>
            <nav className="flex flex-col gap-0.5">
              {section.items.map((item) => (
                <Link
                  key={`${section.title}-${item.label}`}
                  href={item.href}
                  className="group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-foreground/55 transition hover:bg-muted hover:text-foreground/85"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center text-foreground/35 group-hover:text-primary">
                    {item.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate">{item.label}</span>
                    {item.description && (
                      <span className="block truncate text-[11px] font-normal text-foreground/30">
                        {item.description}
                      </span>
                    )}
                  </span>
                </Link>
              ))}
            </nav>
          </div>
        ))}

        {context.tip && (
          <div className="mx-3 mt-auto mb-3 rounded-xl border border-primary/15 bg-primary/5 p-3.5">
            <p className="text-base leading-none">{context.tip.emoji}</p>
            <p className="mt-2 text-[12px] font-semibold text-foreground/80">
              {context.tip.title}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-foreground/45">
              {context.tip.body}
            </p>
          </div>
        )}
      </div>

      <div className="shrink-0 space-y-1 border-t border-border px-3 py-4">
        {context.cta && (
          <Link
            href={context.cta.href}
            className="mb-2 flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_8px_24px_-8px_rgba(var(--primary-shadow),0.55)] transition hover:opacity-95"
          >
            {context.cta.label}
          </Link>
        )}
        <a
          href="mailto:support@cusrecruit.com"
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-foreground/45 transition hover:bg-muted hover:text-foreground/75"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          Get help
        </a>
      </div>
    </aside>
  );
}
