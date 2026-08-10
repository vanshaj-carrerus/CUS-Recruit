import Link from "next/link";

import { PublicBlockRenderer } from "@/components/career-site/blocks/public-block-renderer";
import type {
  CareerJobContext,
  CareerSitePage,
  CareerSiteTheme,
  PublishedJobSummary,
} from "@/lib/career-site/types";
import { collectResponsiveBlocksCss } from "@/lib/career-site/utils";

function themeFontFamily(font: CareerSiteTheme["bodyFont"]) {
  if (font === "serif") return "Georgia, 'Times New Roman', serif";
  if (font === "mono") return "var(--font-geist-mono), monospace";
  return "var(--font-geist-sans), system-ui, sans-serif";
}

export function CareerSitePublicPage({
  tenantName,
  tenantSlug,
  tenantLogoUrl,
  page,
  pages,
  theme,
  jobs,
  jobContext,
}: {
  tenantName: string;
  tenantSlug: string;
  tenantLogoUrl?: string | null;
  page: CareerSitePage;
  pages: CareerSitePage[];
  theme: CareerSiteTheme;
  jobs: PublishedJobSummary[];
  jobContext?: CareerJobContext | null;
}) {
  const navPages = [...pages]
    .sort((a, b) => a.order - b.order)
    .filter((item) => item.visible && item.pageType !== "job");
  const showHeader = theme.showHeader !== false;
  const showNav = theme.showNav !== false;
  const sticky = theme.headerSticky !== false;
  const showFooter = theme.showFooter !== false;
  const responsiveCss = collectResponsiveBlocksCss(page.blocks);
  const logoUrl = theme.logoUrl?.trim() || tenantLogoUrl?.trim() || "";
  const logoAlt = theme.logoAlt?.trim() || `${tenantName} logo`;

  return (
    <main
      className="min-h-screen overflow-x-hidden"
      style={{
        backgroundColor: theme.backgroundColor,
        color: theme.textColor,
        fontFamily: themeFontFamily(theme.bodyFont),
      }}
    >
      {showHeader && (
        <header
          className={`${sticky ? "sticky top-0 z-30" : ""} border-b bg-white/95 backdrop-blur-md`}
          style={{ borderColor: "#e2e8f0" }}
        >
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-6">
            <Link href={`/careers/${tenantSlug}`} className="flex items-center gap-2.5">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={logoAlt}
                  className="h-8 w-8 rounded-lg object-contain"
                />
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

            {showNav && (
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
                        color:
                          page.slug === navPage.slug ||
                          (page.pageType === "job" && navPage.slug === "jobs")
                            ? theme.primaryColor
                            : theme.textColor,
                      }}
                    >
                      {navPage.title}
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>
        </header>
      )}

      <div className="w-full max-w-full overflow-x-hidden">
        {responsiveCss ? (
          <style dangerouslySetInnerHTML={{ __html: responsiveCss }} />
        ) : null}
        {page.blocks.map((block) => (
          <PublicBlockRenderer
            key={block.id}
            block={block}
            theme={theme}
            jobs={jobs}
            tenantSlug={tenantSlug}
            tenantName={tenantName}
            jobContext={jobContext}
          />
        ))}
      </div>

      {showFooter && (
        <footer
          className="border-t px-6 py-10 text-center"
          style={{ borderColor: "#e2e8f0" }}
        >
          {theme.footerText ? (
            <p className="mx-auto max-w-xl text-sm opacity-70">{theme.footerText}</p>
          ) : null}
          {theme.footerShowPrivacy !== false && (
            <p className={`text-xs opacity-50 ${theme.footerText ? "mt-4" : ""}`}>
              <Link href="/privacy" style={{ color: theme.primaryColor }}>
                Privacy Policy
              </Link>
            </p>
          )}
        </footer>
      )}
    </main>
  );
}
