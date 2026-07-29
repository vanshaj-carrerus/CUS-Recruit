"use client";

import { useEffect, useMemo, useState } from "react";

import { BuilderModalShell } from "@/components/career-site/builder/builder-modal-shell";
import {
  ELEMENT_BLOCKS,
  SECTION_TEMPLATES,
  buildSectionTemplate,
  type SectionTemplateId,
} from "@/lib/career-site/templates";
import type { BlockType, CareerSiteBlock } from "@/lib/career-site/types";
import { createBlock } from "@/lib/career-site/utils";

type TabId = "sections" | "elements";

export function AddBlockModal({
  open,
  onClose,
  showJobBlocks,
  insertHint,
  onAddBlocks,
}: {
  open: boolean;
  onClose: () => void;
  showJobBlocks: boolean;
  insertHint?: string | null;
  onAddBlocks: (blocks: CareerSiteBlock[]) => void;
}) {
  const [tab, setTab] = useState<TabId>("sections");
  const [selectedSection, setSelectedSection] = useState<SectionTemplateId>("hero-impact");
  const [selectedElement, setSelectedElement] = useState<BlockType>("section");

  useEffect(() => {
    if (!open) return;
    setTab("sections");
    setSelectedSection("hero-impact");
    setSelectedElement("section");
  }, [open]);

  const sections = useMemo(
    () =>
      SECTION_TEMPLATES.filter(
        (item) => showJobBlocks || item.category !== "Jobs",
      ),
    [showJobBlocks],
  );

  const elements = useMemo(
    () =>
      ELEMENT_BLOCKS.filter(
        (item) => showJobBlocks || item.category !== "Jobs",
      ),
    [showJobBlocks],
  );

  const elementGroups = useMemo(() => {
    const groups = new Map<string, typeof elements>();
    for (const item of elements) {
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    }
    return [...groups.entries()];
  }, [elements]);

  const handleAdd = () => {
    if (tab === "sections") {
      onAddBlocks(buildSectionTemplate(selectedSection));
    } else {
      onAddBlocks([createBlock(selectedElement)]);
    }
    onClose();
  };

  return (
    <BuilderModalShell
      open={open}
      onClose={onClose}
      title="Add content"
      subtitle="Drop in a polished section template, or add a single block."
      wide
    >
      <div className="mb-5 flex w-fit rounded-full bg-black/35 p-0.5">
        {(
          [
            { id: "sections", label: "Section templates" },
            { id: "elements", label: "Single blocks" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              tab === item.id
                ? "bg-white/15 text-white shadow-sm"
                : "text-white/45 hover:text-white/80"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {insertHint ? (
        <p className="mb-4 text-[12px] text-primary/85">
          Inserting into <span className="font-semibold">{insertHint}</span>
        </p>
      ) : (
        <p className="mb-4 text-[12px] text-white/35">
          Adds to the page root unless a section or columns block is selected.
        </p>
      )}

      {tab === "sections" ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((template) => {
            const active = template.id === selectedSection;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => setSelectedSection(template.id)}
                className={`relative overflow-hidden rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-primary/50 bg-primary/10"
                    : "border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]"
                }`}
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-linear-to-br ${template.accent}`}
                />
                <div className="relative">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                    {template.category}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold tracking-tight">
                    {template.title}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-white/45">
                    {template.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-5">
          {elementGroups.map(([category, items]) => (
            <div key={category}>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-white/30">
                {category}
              </p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => {
                  const active = item.type === selectedElement;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => setSelectedElement(item.type)}
                      className={`rounded-xl border px-3.5 py-3 text-left transition ${
                        active
                          ? "border-primary/50 bg-primary/10"
                          : "border-white/8 bg-white/[0.03] hover:border-white/15"
                      }`}
                    >
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-white/40">{item.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleAdd}
          className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#12141a] transition hover:bg-white/90"
        >
          {tab === "sections" ? "Add section" : "Add block"}
        </button>
      </div>
    </BuilderModalShell>
  );
}
