import type { CSSProperties } from "react";

import { PublicApplicationForm } from "@/components/careers/public-application-form";
import type {
  CareerJobContext,
  CareerSiteBlock,
  CareerSiteTheme,
} from "@/lib/career-site/types";
import { blockStyleClassName, resolveBlockStyles, stylesToCss } from "@/lib/career-site/utils";

function formatWorkType(value: string) {
  if (value === "onsite") return "On-site";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatEmploymentType(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("-");
}

function themeFontFamily(font: CareerSiteTheme["headingFont"]) {
  if (font === "serif") return "Georgia, 'Times New Roman', serif";
  if (font === "mono") return "var(--font-geist-mono), monospace";
  return "var(--font-geist-sans), system-ui, sans-serif";
}

export function JobBlockContent({
  block,
  theme,
  job,
  tenantSlug,
  tenantName,
  viewport = "desktop",
  editMode,
}: {
  block: CareerSiteBlock;
  theme: CareerSiteTheme;
  job: CareerJobContext;
  tenantSlug: string;
  tenantName?: string;
  viewport?: import("@/lib/career-site/types").ViewportMode;
  editMode?: boolean;
}) {
  const resolvedStyles = resolveBlockStyles(block, viewport);
  const style = stylesToCss(resolvedStyles);
  const styleClass = blockStyleClassName(block.id);

  switch (block.type) {
    case "job-hero": {
      const ctaLabel = String(block.content.ctaLabel ?? "Apply");
      const ctaHref = String(block.content.ctaHref ?? "#apply");
      const showCta = block.content.showCta !== false;
      const showScrollHint = block.content.showScrollHint !== false;
      const overlayOpacity = Number(block.content.overlayOpacity ?? 0.25);

      const heroStyle: CSSProperties = {
        ...(style as CSSProperties),
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: resolvedStyles.textColor ?? "#ffffff",
        backgroundImage: resolvedStyles.backgroundImage
          ? `linear-gradient(rgba(0,0,0,${overlayOpacity}), rgba(0,0,0,${overlayOpacity})), url(${resolvedStyles.backgroundImage})`
          : undefined,
      };

      return (
        <section style={heroStyle} className={styleClass}>
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-6 py-20 text-center">
            <h1
              className="tracking-tight"
              style={{
                color: "inherit",
                fontFamily: themeFontFamily(theme.headingFont),
                fontSize: style.fontSize ? "inherit" : "2.25rem",
                fontWeight: style.fontWeight ? "inherit" : 700,
              }}
            >
              {job.title}
            </h1>
            {showCta && (
              <a
                href={editMode ? undefined : ctaHref}
                onClick={editMode ? (event) => event.preventDefault() : undefined}
                className="mt-8 inline-flex rounded-md px-8 py-3 text-sm font-semibold transition hover:opacity-90"
                style={{
                  backgroundColor: "#0a0a0a",
                  color: "#ffffff",
                }}
              >
                {ctaLabel}
              </a>
            )}
            {showScrollHint && (
              <span
                className="mt-16 text-2xl opacity-70"
                style={{ color: "inherit" }}
                aria-hidden
              >
                ↓
              </span>
            )}
          </div>
        </section>
      );
    }

    case "job-description": {
      const heading = String(block.content.heading ?? "Job Description");
      const lines = job.description
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      return (
        <div style={style} className={styleClass}>
          <h2
            className="text-xl font-semibold"
            style={{
              fontFamily: themeFontFamily(theme.headingFont),
              color: theme.textColor,
            }}
          >
            {heading}
          </h2>
          <div
            className="mt-4 space-y-4 text-[15px] leading-7"
            style={{
              fontFamily: themeFontFamily(theme.bodyFont),
              color: theme.textColor,
              opacity: 0.85,
            }}
          >
            {lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
      );
    }

    case "job-requirements": {
      const heading = String(block.content.heading ?? "Requirements");
      if (!job.requirementTags.length) {
        return null;
      }

      return (
        <div style={style} className={styleClass}>
          <h2
            className="text-xl font-semibold"
            style={{
              fontFamily: themeFontFamily(theme.headingFont),
              color: theme.textColor,
            }}
          >
            {heading}
          </h2>
          <ul
            className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-7"
            style={{
              fontFamily: themeFontFamily(theme.bodyFont),
              color: theme.textColor,
              opacity: 0.85,
            }}
          >
            {job.requirementTags.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      );
    }

    case "job-meta": {
      const items: { label: string; value: string }[] = [];
      if (block.content.showLocation !== false) {
        items.push({
          label: "Location",
          value: job.location || "Flexible",
        });
      }
      if (block.content.showEmploymentType !== false) {
        items.push({
          label: "Type",
          value: formatEmploymentType(job.employmentType),
        });
      }
      if (block.content.showTeam !== false) {
        items.push({
          label: "Department",
          value: job.team || "General",
        });
      }
      if (block.content.showWorkType === true) {
        items.push({
          label: "Work style",
          value: formatWorkType(job.workType),
        });
      }
      if (block.content.showCompensation === true) {
        items.push({
          label: "Compensation",
          value: job.salaryRange || "Competitive",
        });
      }

      return (
        <div
          style={style}
          className={`grid gap-6 sm:grid-cols-3 ${styleClass}`}
        >
          {items.map((item) => (
            <div key={item.label}>
              <p
                className="text-xs font-semibold uppercase tracking-wider opacity-50"
                style={{ color: theme.textColor }}
              >
                {item.label}
              </p>
              <p
                className="mt-1 text-sm font-semibold"
                style={{ color: theme.textColor }}
              >
                {item.value}
              </p>
            </div>
          ))}
        </div>
      );
    }

    case "job-apply": {
      const heading = String(block.content.heading ?? "Apply for this role");
      const subheading = String(
        block.content.subheading ?? "Complete your profile and upload your resume.",
      );
      const anchorId = String(block.content.anchorId ?? "apply");

      return (
        <div
          id={anchorId}
          style={{
            ...style,
            backgroundColor: "#000000",
          }}
          className={`scroll-mt-24 ${styleClass}`}
        >
          {editMode || job.id === "sample" ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-white/30 p-8 text-center text-white">
              <p className="text-lg font-semibold">{heading}</p>
              <p className="mt-2 text-sm opacity-60">{subheading}</p>
              <p className="mt-4 text-xs opacity-40">
                Application form preview — live on the published job page
              </p>
            </div>
          ) : (
            <PublicApplicationForm
              tenantSlug={tenantSlug}
              tenantName={tenantName || "our company"}
              jobId={job.id}
              jobTitle={job.title}
              jobTeam={job.team}
              jobLocation={job.location}
              jobSalaryRange={job.salaryRange}
              requirementTags={job.requirementTags}
              settings={job.settings}
              variant="embedded"
            />
          )}
        </div>
      );
    }

    default:
      return null;
  }
}

export function isJobBlockType(type: string) {
  return (
    type === "job-hero" ||
    type === "job-description" ||
    type === "job-meta" ||
    type === "job-requirements" ||
    type === "job-apply"
  );
}
