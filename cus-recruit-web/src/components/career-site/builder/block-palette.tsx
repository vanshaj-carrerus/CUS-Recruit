"use client";

export function BlockPalette({
  onOpenLibrary,
  insertTarget,
}: {
  onOpenLibrary: () => void;
  insertTarget?: { label: string; containerType: string } | null;
}) {
  return (
    <div className="shrink-0 border-t border-white/[0.06] bg-[#0e1116]/80 p-3.5">
      <p className="mb-1 text-xs font-semibold tracking-tight text-white/85">Add content</p>
      {insertTarget ? (
        <p className="mb-3 truncate text-[11px] text-primary/80">
          Into <span className="font-semibold">{insertTarget.label}</span>
        </p>
      ) : (
        <p className="mb-3 text-[11px] text-white/35">
          Sections, templates, and individual blocks
        </p>
      )}

      <button
        type="button"
        onClick={onOpenLibrary}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white px-3 py-2.5 text-sm font-semibold text-[#12141a] transition hover:bg-white/90"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Browse library
      </button>
    </div>
  );
}
