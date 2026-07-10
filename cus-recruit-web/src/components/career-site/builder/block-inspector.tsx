"use client";

import type { CareerSiteBlock, CareerSiteTheme } from "@/lib/career-site/types";
import {
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  HEADING_LEVELS,
  TEXT_ALIGNS,
} from "@/lib/career-site/types";
import { canBlockHoldChildren, defaultTheme, findBlockById } from "@/lib/career-site/utils";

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
  };
}
export function BlockInspector({
  blocks,
  selectedBlockId,
  theme,
  onUpdateBlock,
  onUpdateTheme,
  onDeleteBlock,
  onDuplicateBlock,
  onUploadImage,
}: {
  blocks: CareerSiteBlock[];
  selectedBlockId: string | null;
  theme: CareerSiteTheme;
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
        <p className="rounded-lg border border-dashed border-white/10 bg-white/[0.02] p-3 text-xs leading-relaxed text-white/40">
          Click any block on the canvas to edit its content and styles.
        </p>
      </div>
    );
  }

  const updateContent = (key: string, value: unknown) => {
    onUpdateBlock(selected.id, {
      content: { ...(selected.content ?? {}), [key]: value },
    });
  };

  const updateStyle = (key: string, value: string) => {
    onUpdateBlock(selected.id, {
      styles: { ...(selected.styles ?? {}), [key]: value },
    });
  };

  const styles = selected.styles ?? {};
  const content = selected.content ?? {};

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = await onUploadImage(file);
    if (selected.type === "hero" || selected.type === "image") {
      updateStyle("backgroundImage", url);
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

      {(selected.type === "hero" || selected.type === "image") && (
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
        <Field label="Columns">
          <select
            value={textValue(content.columnCount) || "2"}
            onChange={(event) => updateContent("columnCount", Number(event.target.value))}
            className={selectClassName()}
          >
            <option value="2">2 columns</option>
            <option value="3">3 columns</option>
          </select>
        </Field>
      )}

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
        </div>
      </div>

      <div className="border-t border-white/10 pt-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/45">
          Spacing & background
        </p>
        <div className="grid grid-cols-2 gap-3">
          {(["paddingTop", "paddingBottom", "marginTop", "marginBottom"] as const).map(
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
          {(selected.type === "hero" || selected.type === "section") && (
            <Field label="Background image URL">
              <input
                value={textValue(styles.backgroundImage)}
                onChange={(event) => updateStyle("backgroundImage", event.target.value)}
                className={inputClassName()}
              />
            </Field>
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
