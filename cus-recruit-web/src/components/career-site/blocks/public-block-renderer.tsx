import type { CSSProperties, JSX } from "react";
import Link from "next/link";

import type {
  CareerSiteBlock,
  CareerSiteTheme,
  PublishedJobSummary,
} from "@/lib/career-site/types";
import { stylesToCss } from "@/lib/career-site/utils";

function formatWorkType(value: string) {
  if (value === "onsite") return "On-site";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function themeFontFamily(font: CareerSiteTheme["headingFont"]) {
  if (font === "serif") return "Georgia, 'Times New Roman', serif";
  if (font === "mono") return "var(--font-geist-mono), monospace";
  return "var(--font-geist-sans), system-ui, sans-serif";
}

function resolveCareerHref(tenantSlug: string, href: string) {
  if (!href || href === "#") return "#";
  if (href.startsWith("http")) return href;
  if (href === "/jobs" || href === "jobs") return `/careers/${tenantSlug}/jobs`;
  if (href === "/" || href === "/home" || href === "home") return `/careers/${tenantSlug}`;
  const normalized = href.startsWith("/") ? href.slice(1) : href;
  return `/careers/${tenantSlug}/${normalized}`;
}

function PublicBlockContent({
  block,
  theme,
  jobs,
  tenantSlug,
}: {
  block: CareerSiteBlock;
  theme: CareerSiteTheme;
  jobs: PublishedJobSummary[];
  tenantSlug: string;
}) {
  const style = stylesToCss(block.styles);

  switch (block.type) {
    case "hero": {
      const heading = String(block.content.heading ?? "");
      const subheading = String(block.content.subheading ?? "");
      const ctaLabel = String(block.content.ctaLabel ?? "Learn more");
      const ctaHref = String(block.content.ctaHref ?? "#");
      const showCta = block.content.showCta !== false;
      const overlayOpacity = Number(block.content.overlayOpacity ?? 0.35);

      const heroStyle: CSSProperties = {
        ...(style as CSSProperties),
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundImage: block.styles.backgroundImage
          ? `linear-gradient(rgba(0,0,0,${overlayOpacity}), rgba(0,0,0,${overlayOpacity})), url(${block.styles.backgroundImage})`
          : (style.backgroundImage as string | undefined),
      };

      return (
        <section style={heroStyle}>
          <div className="mx-auto w-full max-w-3xl px-6 py-16 text-center">
            <h1
              className="text-4xl font-bold md:text-5xl"
              style={{
                color: block.styles.textColor ?? "#ffffff",
                fontFamily: themeFontFamily(theme.headingFont),
              }}
            >
              {heading}
            </h1>
            <p
              className="mt-4 text-lg"
              style={{ color: block.styles.textColor ?? "#ffffff" }}
            >
              {subheading}
            </p>
            {showCta && (
              <Link
                href={resolveCareerHref(tenantSlug, ctaHref)}
                className="mt-8 inline-flex rounded-full border-2 px-6 py-2.5 text-sm font-semibold transition hover:opacity-90"
                style={{
                  borderColor: theme.primaryColor,
                  color: block.styles.textColor ?? "#ffffff",
                }}
              >
                {ctaLabel}
              </Link>
            )}
          </div>
        </section>
      );
    }

    case "heading": {
      const level = String(block.content.level ?? "h2");
      const text = String(block.content.text ?? "");
      const Tag = level as keyof JSX.IntrinsicElements;

      return (
        <Tag
          style={{
            ...style,
            fontFamily: themeFontFamily(theme.headingFont),
            color: style.color ?? theme.textColor,
          }}
        >
          {text}
        </Tag>
      );
    }

    case "paragraph": {
      const text = String(block.content.text ?? "");

      return (
        <p
          style={{
            ...style,
            fontFamily: themeFontFamily(theme.bodyFont),
            color: style.color ?? theme.textColor,
          }}
        >
          {text}
        </p>
      );
    }

    case "button": {
      const label = String(block.content.label ?? "Button");
      const href = String(block.content.href ?? "#");
      const variant = String(block.content.variant ?? "primary");

      const buttonStyle =
        variant === "outline"
          ? {
              border: `2px solid ${theme.primaryColor}`,
              color: theme.primaryColor,
              backgroundColor: "transparent",
            }
          : {
              backgroundColor: theme.primaryColor,
              color: "#ffffff",
            };

      return (
        <div style={style}>
          <Link
            href={resolveCareerHref(tenantSlug, href)}
            className="inline-flex rounded-lg px-5 py-2.5 text-sm font-semibold transition hover:opacity-90"
            style={buttonStyle}
          >
            {label}
          </Link>
        </div>
      );
    }

    case "image": {
      const src = String(block.content.src ?? "");
      const alt = String(block.content.alt ?? "");
      const caption = String(block.content.caption ?? "");

      return (
        <figure style={style}>
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt}
              className="w-full object-cover"
              style={{ borderRadius: style.borderRadius }}
            />
          ) : (
            <div
              className="flex h-48 items-center justify-center border border-dashed text-sm"
              style={{ borderColor: theme.primaryColor, color: theme.textColor }}
            >
              Image
            </div>
          )}
          {caption && (
            <figcaption className="mt-2 text-center text-sm opacity-70">{caption}</figcaption>
          )}
        </figure>
      );
    }

    case "jobs-list": {
      const heading = String(block.content.heading ?? "Open positions");
      const emptyMessage = String(
        block.content.emptyMessage ?? "No published roles right now.",
      );

      return (
        <div style={style}>
          <h2
            className="text-2xl font-bold"
            style={{ fontFamily: themeFontFamily(theme.headingFont), color: theme.textColor }}
          >
            {heading}
          </h2>
          <div className="mt-6 space-y-4">
            {jobs.length === 0 ? (
              <p className="text-sm opacity-60">{emptyMessage}</p>
            ) : (
              jobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/careers/${tenantSlug}/${job.slug}`}
                  className="block rounded-xl border p-5 transition hover:shadow-md"
                  style={{ borderColor: "#e2e8f0", backgroundColor: "#ffffff" }}
                >
                  <h3 className="text-lg font-semibold" style={{ color: theme.textColor }}>
                    {job.title}
                  </h3>
                  <p className="mt-1 text-sm opacity-60">
                    {block.content.showTeam !== false && job.team ? `${job.team} · ` : ""}
                    {formatWorkType(job.workType)}
                    {block.content.showLocation !== false && job.location
                      ? ` · ${job.location}`
                      : ""}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      );
    }

    case "divider":
      return (
        <hr
          style={{
            border: "none",
            borderTop: `${block.styles.borderWidth ?? "1px"} solid ${block.styles.borderColor ?? "#e2e8f0"}`,
            marginTop: block.styles.marginTop,
            marginBottom: block.styles.marginBottom,
          }}
        />
      );

    case "banner": {
      const text = String(block.content.text ?? "");
      return (
        <div style={style} className="text-sm">
          {text}
        </div>
      );
    }

    case "spacer":
      return <div style={style} aria-hidden />;

    case "card": {
      const title = String(block.content.title ?? "");
      const body = String(block.content.body ?? "");

      return (
        <article style={style}>
          <h3
            className="text-lg font-semibold"
            style={{ fontFamily: themeFontFamily(theme.headingFont), color: theme.textColor }}
          >
            {title}
          </h3>
          <p
            className="mt-2 text-sm leading-7 opacity-75"
            style={{ fontFamily: themeFontFamily(theme.bodyFont) }}
          >
            {body}
          </p>
        </article>
      );
    }

    case "columns": {
      const columnCount = Number(block.content.columnCount ?? 2);
      const children = block.children ?? [];

      return (
        <div style={style} className="grid" data-columns={columnCount}>
          <div
            className="grid gap-6"
            style={{
              gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
              gap: block.styles.gap,
            }}
          >
            {children.map((child) => (
              <PublicBlockRenderer
                key={child.id}
                block={child}
                theme={theme}
                jobs={jobs}
                tenantSlug={tenantSlug}
              />
            ))}
          </div>
        </div>
      );
    }

    case "section": {
      const fullWidth = block.content.fullWidth === true;
      const children = block.children ?? [];

      return (
        <section
          style={{
            ...style,
            marginLeft: fullWidth ? undefined : "auto",
            marginRight: fullWidth ? undefined : "auto",
          }}
          className={fullWidth ? "w-full" : "mx-auto w-full"}
        >
          {children.map((child) => (
            <PublicBlockRenderer
              key={child.id}
              block={child}
              theme={theme}
              jobs={jobs}
              tenantSlug={tenantSlug}
            />
          ))}
        </section>
      );
    }

    default:
      return null;
  }
}

export function PublicBlockRenderer({
  block,
  theme,
  jobs,
  tenantSlug,
}: {
  block: CareerSiteBlock;
  theme: CareerSiteTheme;
  jobs: PublishedJobSummary[];
  tenantSlug: string;
}) {
  return (
    <PublicBlockContent
      block={block}
      theme={theme}
      jobs={jobs}
      tenantSlug={tenantSlug}
    />
  );
}
