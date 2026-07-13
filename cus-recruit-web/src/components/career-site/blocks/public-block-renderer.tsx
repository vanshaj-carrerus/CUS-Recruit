import type { CSSProperties, JSX } from "react";
import Link from "next/link";

import {
  JobBlockContent,
  isJobBlockType,
} from "@/components/career-site/blocks/job-block-content";
import { buildCareerJobPath } from "@/lib/career-site/job-path";
import type {
  CareerJobContext,
  CareerSiteBlock,
  CareerSiteTheme,
  PublishedJobSummary,
} from "@/lib/career-site/types";
import { blockStyleClassName, resolveHeroTypography, stylesToCss, textBlockAlignMargins } from "@/lib/career-site/utils";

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
  if (href.startsWith("#")) return href;
  if (href === "/jobs" || href === "jobs") return `/careers/${tenantSlug}/jobs`;
  if (href === "/" || href === "/home" || href === "home") return `/careers/${tenantSlug}`;
  const normalized = href.startsWith("/") ? href.slice(1) : href;
  return `/careers/${tenantSlug}/${normalized}`;
}

function mergeClass(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function PublicBlockContent({
  block,
  theme,
  jobs,
  tenantSlug,
  tenantName,
  jobContext,
}: {
  block: CareerSiteBlock;
  theme: CareerSiteTheme;
  jobs: PublishedJobSummary[];
  tenantSlug: string;
  tenantName?: string;
  jobContext?: CareerJobContext | null;
}) {
  const styleClass = blockStyleClassName(block.id);

  if (isJobBlockType(block.type) && jobContext) {
    return (
      <JobBlockContent
        block={block}
        theme={theme}
        job={jobContext}
        tenantSlug={tenantSlug}
        tenantName={tenantName}
      />
    );
  }

  const style = stylesToCss(block.styles);
  const columnCount = Number(block.content.columnCount ?? 2);

  switch (block.type) {
    case "hero": {
      const heading = String(block.content.heading ?? "");
      const subheading = String(block.content.subheading ?? "");
      const ctaLabel = String(block.content.ctaLabel ?? "Learn more");
      const ctaHref = String(block.content.ctaHref ?? "#");
      const showCta = block.content.showCta !== false;
      const overlayOpacity = Number(block.content.overlayOpacity ?? 0.35);

      const titleStyles = stylesToCss({
        fontSize: block.styles.fontSize,
        fontWeight: block.styles.fontWeight,
        textColor: block.styles.textColor,
        textAlign: block.styles.textAlign,
        textShadow: block.styles.textShadow,
        ...resolveHeroTypography(block, "headingStyles", "desktop"),
      });
      const subStyles = stylesToCss({
        fontSize: block.styles.fontSize,
        fontWeight: block.styles.fontWeight,
        textColor: block.styles.textColor,
        textAlign: block.styles.textAlign,
        textShadow: block.styles.textShadow,
        ...resolveHeroTypography(block, "subheadingStyles", "desktop"),
      });
      const buttonPartStyles = stylesToCss({
        textColor: block.styles.textColor,
        textShadow: block.styles.textShadow,
        ...resolveHeroTypography(block, "buttonStyles", "desktop"),
      });

      const heroStyle: CSSProperties = {
        ...(style as CSSProperties),
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: (style.color as string | undefined) ?? "#ffffff",
        backgroundImage: block.styles.backgroundImage
          ? `linear-gradient(rgba(0,0,0,${overlayOpacity}), rgba(0,0,0,${overlayOpacity})), url(${block.styles.backgroundImage})`
          : (style.backgroundImage as string | undefined),
      };

      return (
        <section style={heroStyle} className={styleClass}>
          <div className="mx-auto w-full max-w-3xl px-6 py-16 text-center">
            <h1
              className="career-hero-heading tracking-tight"
              style={{
                fontFamily: themeFontFamily(theme.headingFont),
                fontSize: titleStyles.fontSize ?? "2.25rem",
                fontWeight: titleStyles.fontWeight ?? 700,
                color: titleStyles.color ?? (style.color as string | undefined) ?? "#ffffff",
                textAlign: titleStyles.textAlign ?? style.textAlign ?? "center",
                textShadow: titleStyles.textShadow,
              }}
            >
              {heading}
            </h1>
            <p
              className="career-hero-subheading mt-4"
              style={{
                fontFamily: themeFontFamily(theme.bodyFont),
                fontSize: subStyles.fontSize ?? "1.125rem",
                fontWeight: subStyles.fontWeight ?? 400,
                color: subStyles.color ?? (style.color as string | undefined) ?? "#ffffff",
                textAlign: subStyles.textAlign ?? style.textAlign ?? "center",
                textShadow: subStyles.textShadow,
              }}
            >
              {subheading}
            </p>
            {showCta && (
              <Link
                href={resolveCareerHref(tenantSlug, ctaHref)}
                className="career-hero-button mt-8 inline-flex rounded-full border-2 px-6 py-2.5 transition hover:opacity-90"
                style={{
                  borderColor: theme.primaryColor,
                  fontSize: buttonPartStyles.fontSize ?? "0.875rem",
                  fontWeight: buttonPartStyles.fontWeight ?? 600,
                  color:
                    buttonPartStyles.color ??
                    (style.color as string | undefined) ??
                    "#ffffff",
                  textShadow: buttonPartStyles.textShadow,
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
          className={styleClass}
          style={{
            ...style,
            ...textBlockAlignMargins(style),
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
          className={styleClass}
          style={{
            ...style,
            ...textBlockAlignMargins(style),
            fontFamily: themeFontFamily(theme.bodyFont),
            color: style.color ?? theme.textColor,
            whiteSpace: "pre-line",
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
        <div style={style} className={styleClass}>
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
        <figure style={style} className={styleClass}>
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
        <div style={style} className={styleClass}>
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
                  href={buildCareerJobPath(tenantSlug, job)}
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
          className={styleClass}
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
        <div style={style} className={mergeClass("text-sm", styleClass)}>
          {text}
        </div>
      );
    }

    case "spacer":
      return <div style={style} className={styleClass} aria-hidden />;

    case "card": {
      const title = String(block.content.title ?? "");
      const body = String(block.content.body ?? "");
      const cardTextColor = (style.color as string | undefined) ?? theme.textColor;

      return (
        <article
          className={styleClass}
          style={{ ...style, boxSizing: "border-box", maxWidth: "100%" }}
        >
          {title ? (
            <h3
              className="text-lg font-semibold"
              style={{
                fontFamily: themeFontFamily(theme.headingFont),
                color: cardTextColor,
              }}
            >
              {title}
            </h3>
          ) : null}
          <p
            className={`text-sm leading-7 opacity-75 ${title ? "mt-2" : ""}`}
            style={{
              fontFamily: themeFontFamily(theme.bodyFont),
              color: cardTextColor,
              whiteSpace: "pre-line",
            }}
          >
            {body}
          </p>
        </article>
      );
    }

    case "columns": {
      const children = block.children ?? [];

      return (
        <div
          style={{
            ...style,
            width: "100%",
            maxWidth: "100%",
            display: "grid",
            gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
            gap: (style.gap as string | undefined) || "24px",
          }}
          className={mergeClass("min-w-0 max-w-full", styleClass)}
          data-columns={columnCount}
        >
          {children.map((child) => (
            <div key={child.id} className="min-w-0 max-w-full">
              <PublicBlockRenderer
                block={child}
                theme={theme}
                jobs={jobs}
                tenantSlug={tenantSlug}
                tenantName={tenantName}
                jobContext={jobContext}
              />
            </div>
          ))}
        </div>
      );
    }

    case "section": {
      const children = block.children ?? [];
      const contentMaxWidth =
        typeof style.maxWidth === "string" &&
        style.maxWidth !== "100%" &&
        style.maxWidth !== "none"
          ? style.maxWidth
          : "1200px";

      return (
        <section
          style={{
            ...style,
            width: "100%",
            maxWidth: "100%",
            boxSizing: "border-box",
            marginLeft: 0,
            marginRight: 0,
          }}
          className={mergeClass(
            "w-full min-w-0 max-w-full overflow-x-hidden",
            styleClass,
          )}
        >
          <div
            className="mx-auto w-full min-w-0"
            style={{ maxWidth: contentMaxWidth }}
          >
            {children.map((child) => (
              <div key={child.id} className="min-w-0 max-w-full">
                <PublicBlockRenderer
                  block={child}
                  theme={theme}
                  jobs={jobs}
                  tenantSlug={tenantSlug}
                  tenantName={tenantName}
                  jobContext={jobContext}
                />
              </div>
            ))}
          </div>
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
  tenantName,
  jobContext,
}: {
  block: CareerSiteBlock;
  theme: CareerSiteTheme;
  jobs: PublishedJobSummary[];
  tenantSlug: string;
  tenantName?: string;
  jobContext?: CareerJobContext | null;
}) {
  return (
    <PublicBlockContent
      block={block}
      theme={theme}
      jobs={jobs}
      tenantSlug={tenantSlug}
      tenantName={tenantName}
      jobContext={jobContext}
    />
  );
}
