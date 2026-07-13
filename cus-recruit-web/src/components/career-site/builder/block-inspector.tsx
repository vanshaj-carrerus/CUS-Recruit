"use client";

import type {
  BlockStyles,
  CareerSiteBlock,
  CareerSiteTheme,
  ViewportMode,
} from "@/lib/career-site/types";
import {
  BACKGROUND_IMAGE_BLOCK_TYPES,
  BACKGROUND_POSITIONS,
  BACKGROUND_REPEATS,
  BACKGROUND_SIZES,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  HEADING_LEVELS,
  TEXT_ALIGNS,
  TEXT_SHADOW_PRESETS,
  TEXT_STYLE_BLOCK_TYPES,
} from "@/lib/career-site/types";
import {
  applyContentAtViewport,
  applyHeroTypographyStyle,
  canBlockHoldChildren,
  defaultTheme,
  findBlockById,
  isViewportContentKey,
  resolveBlockContent,
  resolveBlockStyles,
  resolveHeroTypography,
  type HeroTypographyPart,
} from "@/lib/career-site/utils";

function supportsBackgroundImage(type: string) {
  return (BACKGROUND_IMAGE_BLOCK_TYPES as readonly string[]).includes(type);
}

function supportsTextShadow(type: string) {
  return (TEXT_STYLE_BLOCK_TYPES as readonly string[]).includes(type);
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-white/45">
        {label}
      </span>
      {children}
    </label>
  );
}

function inputClassName() {
  return "w-full rounded-lg border border-white/10 bg-[#1f242b] px-3 py-2 text-sm text-white outline-none focus:border-primary";
}

function selectClassName() {
  return `${inputClassName()} career-site-select appearance-none bg-[length:12px] bg-[right_0.75rem_center] bg-no-repeat pr-9`;
}

function textValue(value: unknown) {
  return value == null ? "" : String(value);
}

function toColorValue(value: unknown, fallback: string) {
  const candidate = textValue(value);
  return /^#[0-9a-fA-F]{6}$/.test(candidate) ? candidate : fallback;
}

function normalizeTheme(theme: CareerSiteTheme): CareerSiteTheme {
  const defaults = defaultTheme();
  return {
    primaryColor: textValue(theme.primaryColor) || defaults.primaryColor,
    secondaryColor: textValue(theme.secondaryColor) || defaults.secondaryColor,
    backgroundColor: textValue(theme.backgroundColor) || defaults.backgroundColor,
    textColor: textValue(theme.textColor) || defaults.textColor,
    headingFont: theme.headingFont ?? defaults.headingFont,
    bodyFont: theme.bodyFont ?? defaults.bodyFont,
    logoUrl: textValue(theme.logoUrl),
    logoAlt: textValue(theme.logoAlt) || defaults.logoAlt,
    showHeader: theme.showHeader ?? defaults.showHeader,
    showNav: theme.showNav ?? defaults.showNav,
    headerSticky: theme.headerSticky ?? defaults.headerSticky,
    showFooter: theme.showFooter ?? defaults.showFooter,
    footerText: textValue(theme.footerText) || defaults.footerText,
    footerShowPrivacy: theme.footerShowPrivacy ?? defaults.footerShowPrivacy,
  };
}
export function BlockInspector({
  blocks,
  selectedBlockId,
  theme,
  viewport = "desktop",
  onUpdateBlock,
  onUpdateTheme,
  onDeleteBlock,
  onDuplicateBlock,
  onUploadImage,
}: {
  blocks: CareerSiteBlock[];
  selectedBlockId: string | null;
  theme: CareerSiteTheme;
  viewport?: ViewportMode;
  onUpdateBlock: (blockId: string, patch: Partial<CareerSiteBlock>) => void;
  onUpdateTheme: (theme: CareerSiteTheme) => void;
  onDeleteBlock: (blockId: string) => void;
  onDuplicateBlock: (blockId: string) => void;
  onUploadImage: (file: File) => Promise<string>;
}) {
  const selected = selectedBlockId ? findBlockById(blocks, selectedBlockId) : null;
  const safeTheme = normalizeTheme(theme);

  if (!selected) {
    return (
      <div key="theme-inspector" className="career-site-inspector space-y-4 p-4 pb-6">
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <p className="text-xs font-medium text-white/70">Global branding</p>
          <p className="mt-1 text-[11px] leading-relaxed text-white/40">
            These settings apply across your entire career site.
          </p>
        </div>
        <Field label="Primary color">
          <input
            type="color"
            value={toColorValue(safeTheme.primaryColor, "#4f46e5")}
            onChange={(event) =>
              onUpdateTheme({ ...safeTheme, primaryColor: event.target.value })
            }
            className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
          />
        </Field>
        <Field label="Secondary color">
          <input
            type="color"
            value={toColorValue(safeTheme.secondaryColor, "#eef2ff")}
            onChange={(event) =>
              onUpdateTheme({ ...safeTheme, secondaryColor: event.target.value })
            }
            className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
          />
        </Field>
        <Field label="Background color">
          <input
            type="color"
            value={toColorValue(safeTheme.backgroundColor, "#ffffff")}
            onChange={(event) =>
              onUpdateTheme({ ...safeTheme, backgroundColor: event.target.value })
            }
            className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
          />
        </Field>
        <Field label="Text color">
          <input
            type="color"
            value={toColorValue(safeTheme.textColor, "#0f172a")}
            onChange={(event) =>
              onUpdateTheme({ ...safeTheme, textColor: event.target.value })
            }
            className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
          />
        </Field>
        <Field label="Heading font">
          <select
            value={safeTheme.headingFont}
            onChange={(event) =>
              onUpdateTheme({
                ...safeTheme,
                headingFont: event.target.value as CareerSiteTheme["headingFont"],
              })
            }
            className={selectClassName()}
          >
            {FONT_FAMILIES.map((font) => (
              <option key={font} value={font}>
                {font}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Body font">
          <select
            value={safeTheme.bodyFont}
            onChange={(event) =>
              onUpdateTheme({
                ...safeTheme,
                bodyFont: event.target.value as CareerSiteTheme["bodyFont"],
              })
            }
            className={selectClassName()}
          >
            {FONT_FAMILIES.map((font) => (
              <option key={font} value={font}>
                {font}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Logo URL">
          <input
            type="url"
            value={safeTheme.logoUrl}
            onChange={(event) =>
              onUpdateTheme({ ...safeTheme, logoUrl: event.target.value })
            }
            className={inputClassName()}
            placeholder="https://..."
          />
        </Field>
        <Field label="Logo alt text">
          <input
            value={safeTheme.logoAlt}
            onChange={(event) =>
              onUpdateTheme({ ...safeTheme, logoAlt: event.target.value })
            }
            className={inputClassName()}
          />
        </Field>

        <div className="border-t border-white/10 pt-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/45">
            Global header
          </p>
          <div className="space-y-3">
            <Field label="Show header on all pages">
              <select
                value={safeTheme.showHeader ? "true" : "false"}
                onChange={(event) =>
                  onUpdateTheme({
                    ...safeTheme,
                    showHeader: event.target.value === "true",
                  })
                }
                className={selectClassName()}
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </Field>
            <Field label="Show navigation links">
              <select
                value={safeTheme.showNav ? "true" : "false"}
                onChange={(event) =>
                  onUpdateTheme({
                    ...safeTheme,
                    showNav: event.target.value === "true",
                  })
                }
                className={selectClassName()}
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </Field>
            <Field label="Sticky header">
              <select
                value={safeTheme.headerSticky ? "true" : "false"}
                onChange={(event) =>
                  onUpdateTheme({
                    ...safeTheme,
                    headerSticky: event.target.value === "true",
                  })
                }
                className={selectClassName()}
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </Field>
          </div>
        </div>

        <div className="border-t border-white/10 pt-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/45">
            Global footer
          </p>
          <div className="space-y-3">
            <Field label="Show footer on all pages">
              <select
                value={safeTheme.showFooter ? "true" : "false"}
                onChange={(event) =>
                  onUpdateTheme({
                    ...safeTheme,
                    showFooter: event.target.value === "true",
                  })
                }
                className={selectClassName()}
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </Field>
            <Field label="Footer text">
              <textarea
                value={safeTheme.footerText}
                onChange={(event) =>
                  onUpdateTheme({ ...safeTheme, footerText: event.target.value })
                }
                className={`${inputClassName()} min-h-[72px] resize-y`}
                rows={3}
              />
            </Field>
            <Field label="Show privacy link">
              <select
                value={safeTheme.footerShowPrivacy ? "true" : "false"}
                onChange={(event) =>
                  onUpdateTheme({
                    ...safeTheme,
                    footerShowPrivacy: event.target.value === "true",
                  })
                }
                className={selectClassName()}
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </Field>
          </div>
        </div>

        <p className="rounded-lg border border-dashed border-white/10 bg-white/[0.02] p-3 text-xs leading-relaxed text-white/40">
          Click any block on the canvas to edit its content and styles. Header and
          footer settings apply to every page on your career site.
        </p>
      </div>
    );
  }

  const updateContent = (key: string, value: unknown) => {
    if (isViewportContentKey(key)) {
      onUpdateBlock(selected.id, applyContentAtViewport(selected, viewport, key, value));
      return;
    }
    onUpdateBlock(selected.id, {
      content: { ...(selected.content ?? {}), [key]: value },
    });
  };

  const updateStyles = (patch: Partial<BlockStyles>) => {
    if (viewport === "desktop") {
      onUpdateBlock(selected.id, {
        styles: { ...(selected.styles ?? {}), ...patch },
        stylesByViewport: selected.stylesByViewport,
      });
      return;
    }

    onUpdateBlock(selected.id, {
      styles: selected.styles,
      stylesByViewport: {
        ...(selected.stylesByViewport ?? {}),
        [viewport]: {
          ...(selected.stylesByViewport?.[viewport] ?? {}),
          ...patch,
        },
      },
    });
  };

  const updateStyle = (key: keyof BlockStyles, value: string) => {
    updateStyles({ [key]: value });
  };

  const updateHeroTypography = (
    part: HeroTypographyPart,
    key: keyof BlockStyles,
    value: string,
  ) => {
    onUpdateBlock(
      selected.id,
      applyHeroTypographyStyle(selected, viewport, part, key, value),
    );
  };

  const styles = resolveBlockStyles(selected, viewport);
  const content = resolveBlockContent(selected, viewport);
  const heroHeadingStyles = resolveHeroTypography(
    selected,
    "headingStyles",
    viewport,
  );
  const heroSubheadingStyles = resolveHeroTypography(
    selected,
    "subheadingStyles",
    viewport,
  );
  const heroButtonStyles = resolveHeroTypography(
    selected,
    "buttonStyles",
    viewport,
  );
  const viewportLabel =
    viewport === "desktop" ? "Desktop" : viewport === "tablet" ? "Tablet" : "Mobile";
  const isOverrideLayer = viewport !== "desktop";

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = await onUploadImage(file);
    if (supportsBackgroundImage(selected.type) || selected.type === "image") {
      updateStyles({
        backgroundImage: url,
        backgroundSize: styles.backgroundSize || "cover",
        backgroundPosition: styles.backgroundPosition || "center",
        backgroundRepeat: styles.backgroundRepeat || "no-repeat",
        backgroundAttachment: styles.backgroundAttachment || "scroll",
      });
      if (selected.type === "image") updateContent("src", url);
    }
  };

  return (
    <div key={selected.id} className="career-site-inspector space-y-4 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold capitalize text-white">
          {selected.type.replace("-", " ")}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onDuplicateBlock(selected.id)}
            className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-white/70 transition hover:bg-primary/10 hover:text-white"
          >
            Duplicate
          </button>
          <button
            type="button"
            onClick={() => onDeleteBlock(selected.id)}
            className="rounded-md border border-red-500/30 bg-red-500/10 px-2 py-1 text-[11px] font-medium text-red-300 transition hover:bg-red-500/20"
          >
            Delete
          </button>
        </div>
      </div>

      <div
        className={`rounded-lg border px-3 py-2 text-[11px] leading-relaxed ${
          isOverrideLayer
            ? "border-amber-500/30 bg-amber-500/10 text-amber-100/90"
            : "border-primary/20 bg-primary/10 text-primary/90"
        }`}
      >
        Editing <span className="font-semibold">{viewportLabel}</span> styles
        {isOverrideLayer
          ? ". Changes here override desktop from this breakpoint down, until a smaller breakpoint sets its own value."
          : ". These are the base styles used on large screens and inherited by tablet/mobile unless overridden."}
      </div>

      {canBlockHoldChildren(selected.type) && (
        <div className="rounded-lg border border-primary/20 bg-primary/10 px-3 py-2 text-[11px] leading-relaxed text-primary/90">
          Container block — new elements from the palette will be added inside this{" "}
          {selected.type}.
          {selected.children?.length
            ? ` Currently holds ${selected.children.length} child block${selected.children.length !== 1 ? "s" : ""}.`
            : " It is empty — add headings, paragraphs, images, and more."}
        </div>
      )}

      {selected.type === "heading" && (
        <Field label="Heading level">
          <select
            value={textValue(content.level) || "h2"}
            onChange={(event) => updateContent("level", event.target.value)}
            className={selectClassName()}
          >
            {HEADING_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level.toUpperCase()}
              </option>
            ))}
          </select>
        </Field>
      )}

      {(selected.type === "heading" || selected.type === "paragraph") && (
        <div className="space-y-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-white/55">
            Layout
          </p>
          <Field label="Width">
            <input
              value={textValue(styles.width) || ""}
              onChange={(event) => updateStyle("width", event.target.value)}
              className={inputClassName()}
              placeholder="e.g. 100% or 640px"
            />
          </Field>
          <Field label="Max width">
            <input
              value={textValue(styles.maxWidth) || ""}
              onChange={(event) => updateStyle("maxWidth", event.target.value)}
              className={inputClassName()}
              placeholder="e.g. 720px"
            />
          </Field>
          <Field label="Alignment">
            <select
              value={textValue(styles.textAlign) || "left"}
              onChange={(event) => updateStyle("textAlign", event.target.value)}
              className={selectClassName()}
            >
              {TEXT_ALIGNS.map((align) => (
                <option key={align} value={align}>
                  {align}
                </option>
              ))}
            </select>
          </Field>
          <p className="text-[11px] leading-relaxed text-white/40">
            With a set width or max width, alignment also positions the block
            left, center, or right.
          </p>
        </div>
      )}

      {(selected.type === "hero" || selected.type === "button") && (
        <>
          {selected.type === "button" && (
            <>
              <Field label="Label">
                <input
                  value={textValue(content.label)}
                  onChange={(event) => updateContent("label", event.target.value)}
                  className={inputClassName()}
                />
              </Field>
              <Field label="Link">
                <input
                  value={textValue(content.href)}
                  onChange={(event) => updateContent("href", event.target.value)}
                  className={inputClassName()}
                />
              </Field>
            </>
          )}
          {selected.type === "hero" && (
            <>
              <Field label="CTA label">
                <input
                  value={textValue(content.ctaLabel)}
                  onChange={(event) => updateContent("ctaLabel", event.target.value)}
                  className={inputClassName()}
                />
              </Field>
              <Field label="CTA link">
                <input
                  value={textValue(content.ctaHref)}
                  onChange={(event) => updateContent("ctaHref", event.target.value)}
                  className={inputClassName()}
                />
              </Field>
            </>
          )}
        </>
      )}

      {selected.type === "image" && (
        <>
          <Field label="Image URL">
            <input
              value={textValue(content.src)}
              onChange={(event) => updateContent("src", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <Field label="Alt text">
            <input
              value={textValue(content.alt)}
              onChange={(event) => updateContent("alt", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <Field label="Caption">
            <input
              value={textValue(content.caption)}
              onChange={(event) => updateContent("caption", event.target.value)}
              className={inputClassName()}
            />
          </Field>
        </>
      )}

      {(selected.type === "hero" || selected.type === "image" || selected.type === "job-hero") && (
        <Field label="Upload image">
          <input
            type="file"
            accept="image/*"
            onChange={(event) => void handleImageUpload(event)}
            className="text-xs text-white/70"
          />
        </Field>
      )}

      {selected.type === "columns" && (
        <>
          <Field label="Columns">
            <select
              value={textValue(content.columnCount) || "2"}
              onChange={(event) => updateContent("columnCount", Number(event.target.value))}
              className={selectClassName()}
            >
              <option value="1">1 column</option>
              <option value="2">2 columns</option>
              <option value="3">3 columns</option>
              <option value="4">4 columns</option>
              <option value="5">5 columns</option>
              <option value="6">6 columns</option>
            </select>
          </Field>
          <Field label="Column gap">
            <input
              value={textValue(styles.gap) || "24px"}
              onChange={(event) => updateStyle("gap", event.target.value)}
              className={inputClassName()}
              placeholder="24px"
            />
          </Field>
        </>
      )}

      {selected.type === "job-hero" && (
        <>
          <p className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] leading-relaxed text-white/45">
            Title comes from each published job. Customize the Apply button below.
          </p>
          <Field label="CTA label">
            <input
              value={textValue(content.ctaLabel) || "Apply"}
              onChange={(event) => updateContent("ctaLabel", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <Field label="CTA link">
            <input
              value={textValue(content.ctaHref) || "#apply"}
              onChange={(event) => updateContent("ctaHref", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <Field label="Show scroll hint">
            <select
              value={content.showScrollHint === false ? "false" : "true"}
              onChange={(event) =>
                updateContent("showScrollHint", event.target.value === "true")
              }
              className={selectClassName()}
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </Field>
        </>
      )}

      {(selected.type === "job-description" ||
        selected.type === "job-requirements" ||
        selected.type === "job-apply") && (
        <Field label="Heading">
          <input
            value={textValue(content.heading)}
            onChange={(event) => updateContent("heading", event.target.value)}
            className={inputClassName()}
          />
        </Field>
      )}

      {selected.type === "job-apply" && (
        <>
          <Field label="Subheading">
            <input
              value={textValue(content.subheading)}
              onChange={(event) => updateContent("subheading", event.target.value)}
              className={inputClassName()}
            />
          </Field>
          <Field label="Anchor id">
            <input
              value={textValue(content.anchorId) || "apply"}
              onChange={(event) => updateContent("anchorId", event.target.value)}
              className={inputClassName()}
            />
          </Field>
        </>
      )}

      {selected.type === "job-meta" && (
        <>
          <p className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] leading-relaxed text-white/45">
            Values are filled from each job automatically.
          </p>
          {(
            [
              ["showLocation", "Show location"],
              ["showEmploymentType", "Show employment type"],
              ["showTeam", "Show department"],
              ["showWorkType", "Show work style"],
              ["showCompensation", "Show compensation"],
            ] as const
          ).map(([key, label]) => (
            <Field key={key} label={label}>
              <select
                value={
                  key === "showCompensation" || key === "showWorkType"
                    ? content[key] === true
                      ? "true"
                      : "false"
                    : content[key] === false
                      ? "false"
                      : "true"
                }
                onChange={(event) =>
                  updateContent(key, event.target.value === "true")
                }
                className={selectClassName()}
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </Field>
          ))}
        </>
      )}

      {(selected.type === "job-hero" || selected.type === "hero") && (
        <p className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] leading-relaxed text-white/45">
          Background image and display options are in Spacing & background below.
        </p>
      )}

      {selected.type === "section" && (
        <div className="space-y-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <p className="text-[11px] leading-relaxed text-white/45">
            Section background spans the full page width. Inner content is limited
            by max width so text stays readable on large screens.
          </p>
          <Field label="Content max width">
            <input
              value={textValue(styles.maxWidth) || "1200px"}
              onChange={(event) => updateStyle("maxWidth", event.target.value)}
              className={inputClassName()}
              placeholder="e.g. 1200px"
            />
          </Field>
        </div>
      )}

      {selected.type === "hero" ? (
        <div className="space-y-4 border-t border-white/10 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/45">
            Typography
          </p>
          {(
            [
              ["headingStyles", "Title", heroHeadingStyles, "#ffffff"],
              ["subheadingStyles", "Subtext", heroSubheadingStyles, "#ffffff"],
              ["buttonStyles", "Button", heroButtonStyles, "#ffffff"],
            ] as const
          ).map(([part, label, partStyles, fallbackColor]) => (
            <div
              key={part}
              className="space-y-3 rounded-lg border border-white/10 bg-white/[0.03] p-3"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/55">
                {label}
              </p>
              <Field label="Font size">
                <select
                  value={textValue(partStyles.fontSize) || (part === "headingStyles" ? "4xl" : part === "subheadingStyles" ? "lg" : "sm")}
                  onChange={(event) =>
                    updateHeroTypography(part, "fontSize", event.target.value)
                  }
                  className={selectClassName()}
                >
                  {FONT_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Font weight">
                <select
                  value={
                    textValue(partStyles.fontWeight) ||
                    (part === "headingStyles"
                      ? "bold"
                      : part === "buttonStyles"
                        ? "semibold"
                        : "normal")
                  }
                  onChange={(event) =>
                    updateHeroTypography(part, "fontWeight", event.target.value)
                  }
                  className={selectClassName()}
                >
                  {FONT_WEIGHTS.map((weight) => (
                    <option key={weight} value={weight}>
                      {weight}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Text align">
                <select
                  value={textValue(partStyles.textAlign) || "center"}
                  onChange={(event) =>
                    updateHeroTypography(part, "textAlign", event.target.value)
                  }
                  className={selectClassName()}
                >
                  {TEXT_ALIGNS.map((align) => (
                    <option key={align} value={align}>
                      {align}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Text color">
                <input
                  type="color"
                  value={toColorValue(partStyles.textColor, fallbackColor)}
                  onChange={(event) =>
                    updateHeroTypography(part, "textColor", event.target.value)
                  }
                  className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
                />
              </Field>
              <Field label="Text shadow">
                <select
                  value={
                    TEXT_SHADOW_PRESETS.some(
                      (preset) =>
                        preset.value === textValue(partStyles.textShadow),
                    )
                      ? textValue(partStyles.textShadow)
                      : textValue(partStyles.textShadow)
                        ? "__custom__"
                        : ""
                  }
                  onChange={(event) => {
                    if (event.target.value === "__custom__") return;
                    updateHeroTypography(part, "textShadow", event.target.value);
                  }}
                  className={selectClassName()}
                >
                  {TEXT_SHADOW_PRESETS.map((preset) => (
                    <option key={preset.label} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                  {textValue(partStyles.textShadow) &&
                  !TEXT_SHADOW_PRESETS.some(
                    (preset) =>
                      preset.value === textValue(partStyles.textShadow),
                  ) ? (
                    <option value="__custom__">Custom</option>
                  ) : null}
                </select>
              </Field>
              <Field label="Custom shadow (CSS)">
                <input
                  value={textValue(partStyles.textShadow)}
                  onChange={(event) =>
                    updateHeroTypography(part, "textShadow", event.target.value)
                  }
                  className={inputClassName()}
                  placeholder="e.g. 0 2px 8px rgba(0,0,0,0.35)"
                />
              </Field>
            </div>
          ))}
        </div>
      ) : (
        <div className="border-t border-white/10 pt-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/45">
            Typography
          </p>
          <div className="space-y-3">
            <Field label="Font size">
              <select
                value={textValue(styles.fontSize) || "base"}
                onChange={(event) => updateStyle("fontSize", event.target.value)}
                className={selectClassName()}
              >
                {FONT_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Font weight">
              <select
                value={textValue(styles.fontWeight) || "normal"}
                onChange={(event) => updateStyle("fontWeight", event.target.value)}
                className={selectClassName()}
              >
                {FONT_WEIGHTS.map((weight) => (
                  <option key={weight} value={weight}>
                    {weight}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Text align">
              <select
                value={textValue(styles.textAlign) || "left"}
                onChange={(event) => updateStyle("textAlign", event.target.value)}
                className={selectClassName()}
              >
                {TEXT_ALIGNS.map((align) => (
                  <option key={align} value={align}>
                    {align}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Text color">
              <input
                type="color"
                value={toColorValue(styles.textColor, "#0f172a")}
                onChange={(event) => updateStyle("textColor", event.target.value)}
                className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
              />
            </Field>
            {supportsTextShadow(selected.type) && (
              <>
                <Field label="Text shadow">
                  <select
                    value={
                      TEXT_SHADOW_PRESETS.some(
                        (preset) => preset.value === textValue(styles.textShadow),
                      )
                        ? textValue(styles.textShadow)
                        : textValue(styles.textShadow)
                          ? "__custom__"
                          : ""
                    }
                    onChange={(event) => {
                      if (event.target.value === "__custom__") return;
                      updateStyle("textShadow", event.target.value);
                    }}
                    className={selectClassName()}
                  >
                    {TEXT_SHADOW_PRESETS.map((preset) => (
                      <option key={preset.label} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                    {textValue(styles.textShadow) &&
                    !TEXT_SHADOW_PRESETS.some(
                      (preset) => preset.value === textValue(styles.textShadow),
                    ) ? (
                      <option value="__custom__">Custom</option>
                    ) : null}
                  </select>
                </Field>
                <Field label="Custom shadow (CSS)">
                  <input
                    value={textValue(styles.textShadow)}
                    onChange={(event) =>
                      updateStyle("textShadow", event.target.value)
                    }
                    className={inputClassName()}
                    placeholder="e.g. 0 2px 8px rgba(0,0,0,0.35)"
                  />
                </Field>
              </>
            )}
          </div>
        </div>
      )}

      <div className="border-t border-white/10 pt-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/45">
          Spacing & background
        </p>
        <div className="grid grid-cols-2 gap-3">
          {(["paddingTop", "paddingBottom", "paddingLeft", "paddingRight", "marginTop", "marginBottom"] as const).map(
            (key) => (
              <Field key={key} label={key}>
                <input
                  value={textValue(styles[key])}
                  onChange={(event) => updateStyle(key, event.target.value)}
                  className={inputClassName()}
                  placeholder="e.g. 24px"
                />
              </Field>
            ),
          )}
        </div>
        <div className="mt-3 space-y-3">
          <Field label="Background color">
            <input
              type="color"
              value={toColorValue(styles.backgroundColor, "#ffffff")}
              onChange={(event) => updateStyle("backgroundColor", event.target.value)}
              className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
            />
          </Field>

          {supportsBackgroundImage(selected.type) && (
            <div className="space-y-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/45">
                Background image
              </p>
              <Field label="Image URL">
                <input
                  value={textValue(styles.backgroundImage)}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (!value) {
                      updateStyle("backgroundImage", "");
                      return;
                    }
                    updateStyles({
                      backgroundImage: value,
                      backgroundSize: styles.backgroundSize || "cover",
                      backgroundPosition: styles.backgroundPosition || "center",
                      backgroundRepeat: styles.backgroundRepeat || "no-repeat",
                      backgroundAttachment: styles.backgroundAttachment || "scroll",
                    });
                  }}
                  className={inputClassName()}
                  placeholder="https://... or upload below"
                />
              </Field>
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="block w-full text-xs text-white/60 file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white"
                />
              </div>

              {textValue(styles.backgroundImage) ? (
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Size">
                    <select
                      value={textValue(styles.backgroundSize) || "cover"}
                      onChange={(event) => updateStyle("backgroundSize", event.target.value)}
                      className={selectClassName()}
                    >
                      {BACKGROUND_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size === "100% 100%"
                            ? "Stretch"
                            : size === "100% auto"
                              ? "Full width"
                              : size === "auto 100%"
                                ? "Full height"
                                : size.charAt(0).toUpperCase() + size.slice(1)}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Position">
                    <select
                      value={textValue(styles.backgroundPosition) || "center"}
                      onChange={(event) =>
                        updateStyle("backgroundPosition", event.target.value)
                      }
                      className={selectClassName()}
                    >
                      {BACKGROUND_POSITIONS.map((position) => (
                        <option key={position} value={position}>
                          {position}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Attachment">
                    <select
                      value={textValue(styles.backgroundAttachment) || "scroll"}
                      onChange={(event) =>
                        updateStyle("backgroundAttachment", event.target.value)
                      }
                      className={selectClassName()}
                    >
                      <option value="scroll">Scroll (default)</option>
                      <option value="fixed">Fixed (sticky / parallax)</option>
                      <option value="local">Local (scroll with content)</option>
                    </select>
                  </Field>
                  <Field label="Repeat">
                    <select
                      value={textValue(styles.backgroundRepeat) || "no-repeat"}
                      onChange={(event) =>
                        updateStyle("backgroundRepeat", event.target.value)
                      }
                      className={selectClassName()}
                    >
                      {BACKGROUND_REPEATS.map((repeat) => (
                        <option key={repeat} value={repeat}>
                          {repeat}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <div className="col-span-2">
                    <button
                      type="button"
                      onClick={() => updateStyle("backgroundImage", "")}
                      className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/70 transition hover:bg-white/10"
                    >
                      Remove background image
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          <Field label="Border radius">
            <input
              value={textValue(styles.borderRadius)}
              onChange={(event) => updateStyle("borderRadius", event.target.value)}
              className={inputClassName()}
              placeholder="e.g. 12px"
            />
          </Field>
          <Field label="Min height">
            <input
              value={textValue(styles.minHeight)}
              onChange={(event) => updateStyle("minHeight", event.target.value)}
              className={inputClassName()}
              placeholder="e.g. 400px"
            />
          </Field>
        </div>
      </div>
    </div>
  );
}
