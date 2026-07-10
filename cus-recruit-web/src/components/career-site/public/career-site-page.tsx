import Link from "next/link";

import { PublicBlockRenderer } from "@/components/career-site/blocks/public-block-renderer";
import type {
  CareerSitePage,
  CareerSiteTheme,
  PublishedJobSummary,
} from "@/lib/career-site/types";

function themeFontFamily(font: CareerSiteTheme["bodyFont"]) {
  if (font === "serif") return "Georgia, 'Times New Roman', serif";
  if (font === "mono") return "var(--font-geist-mono), monospace";
  return "var(--font-geist-sans), system-ui, sans-serif";
}

export function CareerSitePublicPage({
  tenantName,
  tenantSlug,
  page,
  pages,
  theme,
  jobs,
}: {
  tenantName: string;
  tenantSlug: string;
  page: CareerSitePage;
  pages: CareerSitePage[];
  theme: CareerSiteTheme;
  jobs: PublishedJobSummary[];
}) {
  const navPages = pages.filter((item) => item.visible);

  return (
    <main
      className="min-h-screen"
      style={{
        backgroundColor: theme.backgroundColor,
        color: theme.textColor,
        fontFamily: themeFontFamily(theme.bodyFont),
      }}
    >
      <header
        className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur-md"
        style={{ borderColor: "#e2e8f0" }}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-6">
          <Link href={`/careers/${tenantSlug}`} className="flex items-center gap-2.5">
            {theme.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={theme.logoUrl} alt={theme.logoAlt} className="h-8 w-8 rounded-lg object-cover" />
            ) : (
              <span
                className="grid h-8 w-8 place-content-center rounded-lg text-sm font-bold text-white"
                style={{ backgroundColor: theme.primaryColor }}
              >
                {tenantName.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="text-sm font-semibold">{tenantName}</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navPages.map((navPage) => {
              const href =
                navPage.slug === "home"
                  ? `/careers/${tenantSlug}`
                  : `/careers/${tenantSlug}/${navPage.slug}`;

              return (
                <Link
                  key={navPage.id}
                  href={href}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium transition hover:opacity-80"
                  style={{
                    color: page.slug === navPage.slug ? theme.primaryColor : theme.textColor,
                  }}
                >
                  {navPage.title}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {page.blocks.map((block) => (
        <PublicBlockRenderer
          key={block.id}
          block={block}
          theme={theme}
          jobs={jobs}
          tenantSlug={tenantSlug}
        />
      ))}

      <footer className="border-t px-6 py-8 text-center text-xs opacity-50" style={{ borderColor: "#e2e8f0" }}>
        <Link href="/privacy" style={{ color: theme.primaryColor }}>
          Privacy Policy
        </Link>
      </footer>
    </main>
  );
}
