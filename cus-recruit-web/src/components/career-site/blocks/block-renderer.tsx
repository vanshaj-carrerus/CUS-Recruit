"use client";

import type { CSSProperties, JSX, MouseEvent, ReactNode } from "react";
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
  ViewportMode,
} from "@/lib/career-site/types";
import { resolveBlockContent, resolveBlockStyles, resolveHeroTypography, stylesToCss, textBlockAlignMargins } from "@/lib/career-site/utils";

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

function editModeLinkProps(editMode?: boolean) {
  if (!editMode) return {};
  return {
    onClick: (event: MouseEvent<HTMLAnchorElement>) => event.preventDefault(),
  };
}

function BlockContent({
  block,
  theme,
  jobs,
  tenantSlug,
  tenantName,
  jobContext,
  viewport = "desktop",
  editMode,
  onSelect,
  selectedBlockId,
  onUpdateContent,
  renderChildBlock,
}: {
  block: CareerSiteBlock;
  theme: CareerSiteTheme;
  jobs: PublishedJobSummary[];
  tenantSlug: string;
  tenantName?: string;
  jobContext?: CareerJobContext | null;
  viewport?: ViewportMode;
  editMode?: boolean;
  onSelect?: (blockId: string) => void;
  selectedBlockId?: string | null;
  onUpdateContent?: (blockId: string, content: Record<string, unknown>) => void;
  renderChildBlock?: (block: CareerSiteBlock) => ReactNode;
}) {
  const isSelected = editMode && selectedBlockId === block.id;
  const resolvedStyles = resolveBlockStyles(block, viewport);
  const resolvedContent = resolveBlockContent(block, viewport);
  const style = stylesToCss(resolvedStyles);

  const wrap = (node: ReactNode, className = "") => {
    if (!editMode) return <>{node}</>;

    return (
      <div
        role="button"
        tabIndex={0}
        onClick={(event) => {
          event.stopPropagation();
          onSelect?.(block.id);
        }}
        onKeyDown={(event) => {
          const target = event.target as HTMLElement | null;
          if (
            target?.isContentEditable ||
            target?.closest?.("[contenteditable='true']")
          ) {
            return;
          }
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect?.(block.id);
          }
        }}
        className={`relative min-w-0 max-w-full transition ${className} ${
          isSelected
            ? "ring-2 ring-primary ring-offset-2 ring-offset-white"
            : "hover:ring-1 hover:ring-primary/40"
        }`}
      >
        {node}
      </div>
    );
  };

  if (isJobBlockType(block.type) && jobContext) {
    return wrap(
      <JobBlockContent
        block={block}
        theme={theme}
        job={jobContext}
        tenantSlug={tenantSlug}
        tenantName={tenantName}
        viewport={viewport}
        editMode={editMode}
      />,
    );
  }

  switch (block.type) {
    case "hero": {
      const heading = String(block.content.heading ?? "");
      const subheading = String(block.content.subheading ?? "");
      const ctaLabel = String(block.content.ctaLabel ?? "Learn more");
      const ctaHref = String(block.content.ctaHref ?? "#");
      const showCta = block.content.showCta !== false;
      const overlayOpacity = Number(block.content.overlayOpacity ?? 0.35);

      const titleStyles = stylesToCss({
        fontSize: resolvedStyles.fontSize,
        fontWeight: resolvedStyles.fontWeight,
        textColor: resolvedStyles.textColor,
        textAlign: resolvedStyles.textAlign,
        textShadow: resolvedStyles.textShadow,
        ...resolveHeroTypography(block, "headingStyles", viewport),
      });
      const subStyles = stylesToCss({
        fontSize: resolvedStyles.fontSize,
        fontWeight: resolvedStyles.fontWeight,
        textColor: resolvedStyles.textColor,
        textAlign: resolvedStyles.textAlign,
        textShadow: resolvedStyles.textShadow,
        ...resolveHeroTypography(block, "subheadingStyles", viewport),
      });
      const buttonStyles = stylesToCss({
        textColor: resolvedStyles.textColor,
        textShadow: resolvedStyles.textShadow,
        ...resolveHeroTypography(block, "buttonStyles", viewport),
      });

      const heroStyle: CSSProperties = {
        ...(style as CSSProperties),
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: resolvedStyles.textColor ?? "#ffffff",
        backgroundImage: resolvedStyles.backgroundImage
          ? `linear-gradient(rgba(0,0,0,${overlayOpacity}), rgba(0,0,0,${overlayOpacity})), url(${resolvedStyles.backgroundImage})`
          : (style.backgroundImage as string | undefined),
      };

      const heroTitleStyle: CSSProperties = {
        fontFamily: themeFontFamily(theme.headingFont),
        fontSize: titleStyles.fontSize ?? "2.25rem",
        fontWeight: titleStyles.fontWeight ?? 700,
        color: titleStyles.color ?? resolvedStyles.textColor ?? "#ffffff",
        textAlign: titleStyles.textAlign ?? style.textAlign ?? "center",
        textShadow: titleStyles.textShadow,
      };

      const heroSubStyle: CSSProperties = {
        fontFamily: themeFontFamily(theme.bodyFont),
        fontSize: subStyles.fontSize ?? "1.125rem",
        fontWeight: subStyles.fontWeight ?? 400,
        color: subStyles.color ?? resolvedStyles.textColor ?? "#ffffff",
        textAlign: subStyles.textAlign ?? style.textAlign ?? "center",
        textShadow: subStyles.textShadow,
      };

      const heroButtonStyle: CSSProperties = {
        borderColor: theme.primaryColor,
        fontSize: buttonStyles.fontSize ?? "0.875rem",
        fontWeight: buttonStyles.fontWeight ?? 600,
        color: buttonStyles.color ?? resolvedStyles.textColor ?? "#ffffff",
        textShadow: buttonStyles.textShadow,
      };

      return wrap(
        <section style={heroStyle}>
          <div className="mx-auto w-full max-w-3xl px-6 py-16 text-center">
            {editMode ? (
              <>
                <h1
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(event) =>
                    onUpdateContent?.(block.id, {
                      ...block.content,
                      heading: event.currentTarget.textContent ?? "",
                    })
                  }
                  className="career-hero-heading outline-none tracking-tight"
                  style={heroTitleStyle}
                >
                  {heading}
                </h1>
                <p
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(event) =>
                    onUpdateContent?.(block.id, {
                      ...block.content,
                      subheading: event.currentTarget.textContent ?? "",
                    })
                  }
                  className="career-hero-subheading mt-4 outline-none"
                  style={heroSubStyle}
                >
                  {subheading}
                </p>
              </>
            ) : (
              <>
                <h1
                  className="career-hero-heading tracking-tight"
                  style={heroTitleStyle}
                >
                  {heading}
                </h1>
                <p className="career-hero-subheading mt-4" style={heroSubStyle}>
                  {subheading}
                </p>
              </>
            )}
            {showCta && (
              <Link
                href={resolveCareerHref(tenantSlug, ctaHref)}
                className="career-hero-button mt-8 inline-flex rounded-full border-2 px-6 py-2.5 transition hover:opacity-90"
                style={heroButtonStyle}
                {...editModeLinkProps(editMode)}
              >
                {ctaLabel}
              </Link>
            )}
          </div>
        </section>,
      );
    }

    case "heading": {
      const level = String(block.content.level ?? "h2");
      const text = String(block.content.text ?? "");
      const Tag = level as keyof JSX.IntrinsicElements;
      const layoutStyle: CSSProperties = {
        ...style,
        ...textBlockAlignMargins(style),
        fontFamily: themeFontFamily(theme.headingFont),
        color: style.color ?? theme.textColor,
      };

      return wrap(
        <Tag
          style={layoutStyle}
          contentEditable={editMode}
          suppressContentEditableWarning={editMode}
          onBlur={
            editMode
              ? (event) =>
                  onUpdateContent?.(block.id, {
                    ...block.content,
                    text: event.currentTarget.textContent ?? "",
                  })
              : undefined
          }
          className={editMode ? "outline-none" : undefined}
        >
          {text}
        </Tag>,
      );
    }

    case "paragraph": {
      const text = String(block.content.text ?? "");
      const layoutStyle: CSSProperties = {
        ...style,
        ...textBlockAlignMargins(style),
        fontFamily: themeFontFamily(theme.bodyFont),
        color: style.color ?? theme.textColor,
        whiteSpace: "pre-line",
      };

      return wrap(
        <p
          style={layoutStyle}
          contentEditable={editMode}
          suppressContentEditableWarning={editMode}
          onBlur={
            editMode
              ? (event) =>
                  onUpdateContent?.(block.id, {
                    ...block.content,
                    text: event.currentTarget.innerText ?? "",
                  })
              : undefined
          }
          className={editMode ? "outline-none" : undefined}
        >
          {text}
        </p>,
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

      return wrap(
        <div style={style}>
          <Link
            href={resolveCareerHref(tenantSlug, href)}
            className="inline-flex rounded-lg px-5 py-2.5 text-sm font-semibold transition hover:opacity-90"
            style={buttonStyle}
            {...editModeLinkProps(editMode)}
          >
            {label}
          </Link>
        </div>,
      );
    }

    case "image": {
      const src = String(block.content.src ?? "");
      const alt = String(block.content.alt ?? "");
      const caption = String(block.content.caption ?? "");

      return wrap(
        <figure style={style}>
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={alt} className="w-full object-cover" style={{ borderRadius: style.borderRadius }} />
          ) : (
            <div
              className="flex h-48 items-center justify-center border border-dashed text-sm"
              style={{ borderColor: theme.primaryColor, color: theme.textColor }}
            >
              {editMode ? "Add image URL in inspector" : "Image"}
            </div>
          )}
          {caption && <figcaption className="mt-2 text-center text-sm opacity-70">{caption}</figcaption>}
        </figure>,
      );
    }

    case "jobs-list": {
      const heading = String(block.content.heading ?? "Open positions");
      const emptyMessage = String(
        block.content.emptyMessage ?? "No published roles right now.",
      );

      return wrap(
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
                  href={buildCareerJobPath(tenantSlug, job)}
                  className="block rounded-xl border p-5 transition hover:shadow-md"
                  style={{ borderColor: "#e2e8f0", backgroundColor: "#ffffff" }}
                  {...editModeLinkProps(editMode)}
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
        </div>,
      );
    }

    case "divider":
      return wrap(
        <hr
          style={{
            border: "none",
            borderTop: `${resolvedStyles.borderWidth ?? "1px"} solid ${resolvedStyles.borderColor ?? "#e2e8f0"}`,
            marginTop: resolvedStyles.marginTop,
            marginBottom: resolvedStyles.marginBottom,
          }}
        />,
      );

    case "banner": {
      const text = String(block.content.text ?? "");
      return wrap(
        <div style={style} className="text-sm">
          {text}
        </div>,
      );
    }

    case "spacer":
      return wrap(<div style={style} aria-hidden />);

    case "card": {
      const title = String(block.content.title ?? "");
      const body = String(block.content.body ?? "");
      const cardTextColor = (style.color as string | undefined) ?? theme.textColor;

      return wrap(
        <article style={{ ...style, boxSizing: "border-box", maxWidth: "100%" }}>
          {title ? (
            <h3
              className="text-lg font-semibold"
              style={{
                fontFamily: themeFontFamily(theme.headingFont),
                color: cardTextColor,
              }}
              contentEditable={editMode}
              suppressContentEditableWarning={editMode}
              onBlur={
                editMode
                  ? (event) =>
                      onUpdateContent?.(block.id, {
                        ...block.content,
                        title: event.currentTarget.textContent ?? "",
                      })
                  : undefined
              }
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
            contentEditable={editMode}
            suppressContentEditableWarning={editMode}
            onBlur={
              editMode
                ? (event) =>
                    onUpdateContent?.(block.id, {
                      ...block.content,
                      body: event.currentTarget.innerText ?? "",
                    })
                : undefined
            }
          >
            {body}
          </p>
        </article>,
      );
    }

    case "columns": {
      const columnCount = Number(resolvedContent.columnCount ?? 2);
      const children = block.children ?? [];

      return wrap(
        <div
          style={{
            ...style,
            width: "100%",
            maxWidth: "100%",
            display: "grid",
            gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
            gap: resolvedStyles.gap || "24px",
          }}
          className="min-w-0 max-w-full"
          data-columns={columnCount}
        >
          {children.length > 0 ? (
            children.map((child) =>
              renderChildBlock ? (
                <div key={child.id} className="min-w-0 max-w-full">
                  {renderChildBlock(child)}
                </div>
              ) : (
                <BlockRenderer
                  key={child.id}
                  block={child}
                  theme={theme}
                  jobs={jobs}
                  tenantSlug={tenantSlug}
                  tenantName={tenantName}
                  jobContext={jobContext}
                  viewport={viewport}
                  editMode={editMode}
                  onSelect={onSelect}
                  selectedBlockId={selectedBlockId}
                  onUpdateContent={onUpdateContent}
                  renderChildBlock={renderChildBlock}
                />
              ),
            )
          ) : editMode ? (
            <div className="col-span-full m-4 flex min-h-[72px] items-center justify-center rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 px-4 text-center text-xs text-primary/70">
              Empty columns — add blocks while this container is selected
            </div>
          ) : null}
        </div>,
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
      const outerStyle: CSSProperties = {
        ...style,
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        marginLeft: 0,
        marginRight: 0,
      };

      return wrap(
        <section
          style={outerStyle}
          className={`w-full min-w-0 max-w-full overflow-x-hidden ${
            isSelected && editMode
              ? "outline-2 outline-dashed outline-primary/40"
              : ""
          }`}
        >
          <div
            className="mx-auto w-full min-w-0"
            style={{ maxWidth: contentMaxWidth }}
          >
            {children.length > 0 ? (
              children.map((child) =>
                renderChildBlock ? (
                  <div key={child.id} className="min-w-0 max-w-full">
                    {renderChildBlock(child)}
                  </div>
                ) : (
                  <BlockRenderer
                    key={child.id}
                    block={child}
                    theme={theme}
                    jobs={jobs}
                    tenantSlug={tenantSlug}
                    tenantName={tenantName}
                    jobContext={jobContext}
                    viewport={viewport}
                    editMode={editMode}
                    onSelect={onSelect}
                    selectedBlockId={selectedBlockId}
                    onUpdateContent={onUpdateContent}
                    renderChildBlock={renderChildBlock}
                  />
                ),
              )
            ) : editMode ? (
              <div className="m-4 flex min-h-[96px] items-center justify-center rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 px-4 text-center text-xs text-primary/70">
                Empty section — select it and add blocks from the palette
              </div>
            ) : null}
          </div>
        </section>,
        "w-full max-w-full",
      );
    }

    default:
      return null;
  }
}

export function BlockRenderer({
  block,
  theme,
  jobs,
  tenantSlug,
  tenantName,
  jobContext,
  viewport = "desktop",
  editMode,
  onSelect,
  selectedBlockId,
  onUpdateContent,
  renderChildBlock,
}: {
  block: CareerSiteBlock;
  theme: CareerSiteTheme;
  jobs: PublishedJobSummary[];
  tenantSlug: string;
  tenantName?: string;
  jobContext?: CareerJobContext | null;
  viewport?: ViewportMode;
  editMode?: boolean;
  onSelect?: (blockId: string) => void;
  selectedBlockId?: string | null;
  onUpdateContent?: (blockId: string, content: Record<string, unknown>) => void;
  renderChildBlock?: (block: CareerSiteBlock) => ReactNode;
}) {
  return (
    <BlockContent
      block={block}
      theme={theme}
      jobs={jobs}
      tenantSlug={tenantSlug}
      tenantName={tenantName}
      jobContext={jobContext}
      viewport={viewport}
      editMode={editMode}
      onSelect={onSelect}
      selectedBlockId={selectedBlockId}
      onUpdateContent={onUpdateContent}
      renderChildBlock={renderChildBlock}
    />
  );
}
