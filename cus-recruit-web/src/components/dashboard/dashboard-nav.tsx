"use client";

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Permission } from "@/lib/permissions";

type NavItem = {
  label: string;
  href: string;
  permission?: Permission;
  match?: (pathname: string, href: string) => boolean;
  icon: ReactNode;
};

type IndicatorMetrics = {
  left: number;
  width: number;
  ready: boolean;
};

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    match: (pathname, href) => pathname === href,
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1h-2z" />
      </svg>
    ),
  },
  {
    label: "Applications",
    href: "/dashboard/applications",
    permission: "applications.manage",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    label: "Candidates",
    href: "/dashboard/candidates",
    permission: "applications.manage",
    match: (pathname, href) =>
      pathname === href || pathname.startsWith("/dashboard/candidates"),
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    label: "Jobs",
    href: "/dashboard/jobs",
    permission: "jobs.manage",
    match: (pathname, href) =>
      pathname === href || pathname.startsWith("/dashboard/jobs"),
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    match: (pathname, href) =>
      pathname === href || pathname.startsWith("/dashboard/analytics"),
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    label: "Team",
    href: "/dashboard/team",
    permission: "team.manage",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
];

function isActive(
  pathname: string,
  href: string,
  match?: (pathname: string, href: string) => boolean,
) {
  if (match) return match(pathname, href);
  return pathname.startsWith(href);
}

function getVisibleItems(permissions: Permission[]) {
  const canAnalytics =
    permissions.includes("jobs.manage") ||
    permissions.includes("applications.manage");

  const visibleItems = navItems.filter((item) => {
    if (item.href === "/dashboard/analytics") return canAnalytics;
    return !item.permission || permissions.includes(item.permission);
  });

  const careerSiteItem = {
    label: "Career Site",
    href: "/dashboard/career-site",
    permission: "career_site.manage" as Permission,
    match: (pathname: string, href: string) =>
      pathname === href || pathname.startsWith("/dashboard/career-site"),
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
      </svg>
    ),
  };

  const settingsItem = {
    label: "Settings",
    href: "/dashboard/settings",
    match: (pathname: string, href: string) =>
      pathname === href || pathname.startsWith("/dashboard/settings"),
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  };

  return [
    ...visibleItems,
    ...(permissions.includes("career_site.manage") ? [careerSiteItem] : []),
    settingsItem,
  ];
}

function useNavIndicator(
  containerRef: React.RefObject<HTMLElement | null>,
  itemRefs: React.MutableRefObject<(HTMLElement | null)[]>,
  targetIndex: number,
  itemCount: number,
) {
  const [indicator, setIndicator] = useState<IndicatorMetrics>({
    left: 0,
    width: 0,
    ready: false,
  });

  const measure = useCallback(
    (index: number) => {
      const container = containerRef.current;
      const item = itemRefs.current[index];
      if (!container || !item || index < 0) return;

      const containerRect = container.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();

      setIndicator({
        left: itemRect.left - containerRect.left,
        width: itemRect.width,
        ready: true,
      });
    },
    [containerRef, itemRefs],
  );

  useLayoutEffect(() => {
    if (targetIndex >= 0) measure(targetIndex);
  }, [targetIndex, itemCount, measure]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleResize = () => {
      if (targetIndex >= 0) measure(targetIndex);
    };

    const observer = new ResizeObserver(handleResize);
    observer.observe(container);
    window.addEventListener("resize", handleResize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [containerRef, targetIndex, measure]);

  return { indicator, measure };
}

function DesktopDashboardNav({ items, pathname }: { items: NavItem[]; pathname: string }) {
  const containerRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const activeIndex = items.findIndex((item) => isActive(pathname, item.href, item.match));
  const { indicator } = useNavIndicator(containerRef, itemRefs, activeIndex, items.length);

  return (
    <nav ref={containerRef} className="relative hidden items-center gap-0.5 lg:flex">
      <div
        className="nav-indicator-track pointer-events-none absolute inset-x-0 bottom-0 h-px"
        aria-hidden
      />

      <div
        className="nav-indicator-bar pointer-events-none absolute bottom-0 h-0.5 rounded-full bg-primary"
        style={{
          transform: `translateX(${indicator.left}px)`,
          width: indicator.width,
          opacity: indicator.ready ? 1 : 0,
        }}
        aria-hidden
      />

      {items.map((item, index) => {
        const active = isActive(pathname, item.href, item.match);

        return (
          <Link
            key={item.label}
            ref={(element) => {
              itemRefs.current[index] = element;
            }}
            href={item.href}
            className="relative px-2.5 py-4 xl:px-3"
            aria-current={active ? "page" : undefined}
          >
            <span
              className={`nav-link-label block text-[13px] font-medium ${
                active
                  ? "text-foreground"
                  : "text-foreground/45 hover:text-foreground/80"
              }`}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

function MobileDashboardNav({ items, pathname }: { items: NavItem[]; pathname: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const activeIndex = items.findIndex((item) => isActive(pathname, item.href, item.match));
  const { indicator } = useNavIndicator(containerRef, itemRefs, activeIndex, items.length);

  useLayoutEffect(() => {
    const activeItem = itemRefs.current[activeIndex];
    activeItem?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeIndex, pathname]);

  return (
    <div
      ref={containerRef}
      className="relative flex gap-1 overflow-x-auto border-t border-border px-4 py-2.5 lg:hidden"
    >
      <div
        className="nav-mobile-pill pointer-events-none absolute top-2.5 h-[calc(100%-1.25rem)] rounded-lg"
        style={{
          transform: `translateX(${indicator.left}px)`,
          width: indicator.width,
          opacity: indicator.ready ? 1 : 0,
        }}
        aria-hidden
      />

      {items.map((item, index) => {
        const active = isActive(pathname, item.href, item.match);

        return (
          <Link
            key={item.label}
            ref={(element) => {
              itemRefs.current[index] = element;
            }}
            href={item.href}
            className="relative z-1 shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-200"
            aria-current={active ? "page" : undefined}
          >
            <span
              className={`nav-link-label block ${active ? "text-primary" : "text-foreground/45"}`}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function DashboardNav({
  variant,
  tenantSlug: _tenantSlug,
  permissions,
}: {
  variant: "desktop" | "mobile" | "sidebar";
  tenantSlug?: string;
  permissions: Permission[];
}) {
  const pathname = usePathname();
  const items = getVisibleItems(permissions);

  if (variant === "sidebar") {
    // Settings is pinned to the bottom of the sidebar; everything else stacks at the top.
    const main = items.filter((item) => item.href !== "/dashboard/settings");
    const settings = items.find((item) => item.href === "/dashboard/settings");
    const link = (item: NavItem) => {
      const active = isActive(pathname, item.href, item.match);
      return (
        <Link
          key={item.label}
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={`group relative flex h-10 items-center gap-3 rounded-xl px-3 text-[13.5px] font-medium transition-all duration-200 [&_svg]:h-[18px] [&_svg]:w-[18px] ${
            active
              ? "bg-[#EEEAFD] text-[#7c3aed]"
              : "text-foreground/60 hover:translate-x-0.5 hover:bg-[#F5F3FE] hover:text-[#7c3aed]"
          }`}
        >
          <span className="shrink-0 transition-transform duration-200 group-hover:scale-110">
            {item.icon}
          </span>
          {item.label}
        </Link>
      );
    };

    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <nav className="flex flex-col gap-1" aria-label="Dashboard">
          {main.map(link)}
        </nav>
        {settings && <nav className="mt-auto flex flex-col gap-1 pt-4">{link(settings)}</nav>}
      </div>
    );
  }

  if (variant === "mobile") {
    return <MobileDashboardNav items={items} pathname={pathname} />;
  }

  return <DesktopDashboardNav items={items} pathname={pathname} />;
}
