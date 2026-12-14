"use client";

import { usePathname } from "next/navigation";

/** Public website routes that get the page-enter animation (app areas are left alone). */
const MARKETING = /^\/($|product|solutions|about|pricing|book-a-demo|help|privacy)/;

/**
 * Re-mounts on every navigation, so the `page-enter` CSS animation replays each
 * time the visitor moves between website pages. The sticky navbar is not
 * animated — only the page content and footer glide in.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (!MARKETING.test(pathname)) return children;
  return <div className="page-enter">{children}</div>;
}
