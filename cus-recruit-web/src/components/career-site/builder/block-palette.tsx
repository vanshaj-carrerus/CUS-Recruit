"use client";

import type { BlockType } from "@/lib/career-site/types";
import { BLOCK_TYPES } from "@/lib/career-site/types";

const BLOCK_LABELS: Record<BlockType, string> = {
  section: "Section",
  hero: "Hero",
  heading: "Heading",
  paragraph: "Paragraph",
  button: "Button",
  image: "Image",
  "jobs-list": "Jobs list",
  divider: "Divider",
  columns: "Columns",
  banner: "Banner",
  spacer: "Spacer",
  card: "Card",
  "job-hero": "Job hero",
  "job-description": "Job description",
  "job-meta": "Job details",
  "job-requirements": "Requirements",
  "job-apply": "Apply form",
};

const BLOCK_ICONS: Record<BlockType, string> = {
  section: "▭",
  hero: "◆",
  heading: "H",
  paragraph: "¶",
  button: "⬚",
  image: "🖼",
  "jobs-list": "💼",
  divider: "—",
  columns: "▥",
  banner: "▬",
  spacer: "↕",
  card: "▢",
  "job-hero": "◆",
  "job-description": "📄",
  "job-meta": "ℹ",
  "job-requirements": "✓",
  "job-apply": "✉",
};

const BLOCK_CATEGORIES: { label: string; types: BlockType[] }[] = [
  { label: "Layout", types: ["section", "hero", "columns", "spacer", "divider"] },
  { label: "Content", types: ["heading", "paragraph", "button", "card", "banner"] },
  { label: "Media & Jobs", types: ["image", "jobs-list"] },
  {
    label: "Job page",
    types: [
      "job-hero",
      "job-description",
      "job-meta",
      "job-requirements",
      "job-apply",
    ],
  },
];

export function BlockPalette({
  onAddBlock,
  insertTarget,
  showJobBlocks = false,
}: {
  onAddBlock: (type: BlockType) => void;
  insertTarget?: { label: string; containerType: string } | null;
  showJobBlocks?: boolean;
}) {
  const availableTypes = new Set(BLOCK_TYPES);

  return (
    <div className="shrink-0 border-t border-white/10 bg-[#12151a] p-4">
      <p className="mb-1 text-xs font-semibold text-white/80">Add block</p>
      {insertTarget ? (
        <p className="mb-3 rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1.5 text-[11px] leading-relaxed text-primary/90">
          Adding inside <span className="font-semibold">{insertTarget.label}</span>{" "}
          ({insertTarget.containerType})
        </p>
      ) : (
        <p className="mb-3 text-[11px] text-white/40">
          Adds to page root. Select a section or columns block to nest inside it.
        </p>
      )}

      <div className="career-site-builder-scroll max-h-52 space-y-3 overflow-y-auto pr-1">
        {BLOCK_CATEGORIES.map((category) => {
          if (category.label === "Job page" && !showJobBlocks) {
            return null;
          }

          const types = category.types.filter((type) => availableTypes.has(type));
          if (types.length === 0) return null;

          return (
            <div key={category.label}>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/30">
                {category.label}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {types.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onAddBlock(type)}
                    className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-left text-xs font-medium text-white/75 transition hover:border-primary/40 hover:bg-primary/10 hover:text-white"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-white/5 text-[10px]">
                      {BLOCK_ICONS[type]}
                    </span>
                    <span className="truncate">{BLOCK_LABELS[type]}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
