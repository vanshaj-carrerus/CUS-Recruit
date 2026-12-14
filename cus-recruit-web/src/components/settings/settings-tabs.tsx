"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { label: "Appearance", href: "/dashboard/settings", exact: true },
  { label: "Templates", href: "/dashboard/settings/templates" },
  { label: "Team", href: "/dashboard/team" },
  { label: "Career site", href: "/dashboard/career-site" },
];

/** Pill tab strip shown under the Settings page title. */
export function SettingsTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Settings sections"
      className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-[#EFEDF8] dark:bg-white/5 p-1"
    >
      {TABS.map((tab) => {
        const active = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition ${
              active
                ? "bg-[#9365FF] text-white shadow-[0_6px_14px_-6px_rgba(147,101,255,0.7)]"
                : "bg-surface text-foreground hover:text-[#9365FF]"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
