"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { label: "Applications", href: "/dashboard/applications" },
  { label: "Jobs", href: "/dashboard" },
  { label: "Candidates", href: "#" },
  { label: "Nurture", href: "#" },
  { label: "Surveys", href: "#" },
  { label: "Analytics", href: "#" },
  { label: "Promotions", href: "#" },
  { label: "Career Site", href: "/careers/demo-company" },
];

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") {
    return pathname === "/dashboard" || pathname.startsWith("/dashboard/jobs/");
  }
  return pathname.startsWith(href);
}

export function DashboardNav({ variant }: { variant: "desktop" | "mobile" }) {
  const pathname = usePathname();

  if (variant === "mobile") {
    return (
      <div className="flex gap-1 overflow-x-auto border-t border-border/60 px-6 py-2 lg:hidden">
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              isActive(pathname, item.href)
                ? "bg-secondary text-primary"
                : "text-foreground/60 hover:bg-muted"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    );
  }

  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {navItems.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className={`relative px-3 py-4 text-sm font-medium transition-colors ${
            isActive(pathname, item.href)
              ? "text-primary"
              : "text-foreground/60 hover:text-foreground"
          }`}
        >
          {item.label}
          {isActive(pathname, item.href) && (
            <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />
          )}
        </Link>
      ))}
    </nav>
  );
}
