"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type PillOption<T extends string> = {
  value: T;
  label: string;
  /** Tailwind background class for a small colour dot before the label. */
  dot?: string;
};

/**
 * Pill-shaped dropdown with a floating white menu, used by the Applications filters and the
 * list-view stage selector. The menu is portalled so table scroll containers never clip it.
 */
export function PillSelect<T extends string>({
  value,
  options,
  onChange,
  placeholder,
  ariaLabel,
  className = "",
  buttonClassName,
  disabled,
  align = "start",
}: {
  value: T;
  options: PillOption<T>[];
  onChange: (value: T) => void;
  /** Label shown when `value` is not one of `options` (e.g. "All stages"). */
  placeholder?: string;
  ariaLabel: string;
  className?: string;
  /** Replaces the default button look (used for the coloured stage pill). */
  buttonClassName?: string;
  disabled?: boolean;
  align?: "start" | "center";
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; minWidth: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const selected = options.find((option) => option.value === value);
  const hasDots = options.some((option) => option.dot);

  const place = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const menuWidth = Math.max(rect.width, 150);
    const left =
      align === "center" ? rect.left + rect.width / 2 - menuWidth / 2 : rect.left;
    setPosition({
      top: rect.bottom + 6,
      left: Math.max(8, Math.min(left, window.innerWidth - menuWidth - 8)),
      minWidth: menuWidth,
    });
  }, [align]);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onPointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    // Focus the selected option so arrow keys / Enter work immediately.
    requestAnimationFrame(() => {
      const current = menuRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
      (current ?? menuRef.current?.querySelector<HTMLButtonElement>("button"))?.focus();
    });
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  const onMenuKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === "ArrowDown" ? index + 1 : index - 1;
    items[(next + items.length) % items.length]?.focus();
  };

  return (
    <div className={`relative inline-flex ${className}`} onClick={(event) => event.stopPropagation()}>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={
          buttonClassName ??
          "inline-flex h-[38px] items-center gap-2 whitespace-nowrap rounded-full border border-border/60 bg-surface px-4 text-[13px] font-medium text-foreground/80 transition hover:bg-secondary disabled:opacity-60"
        }
      >
        {selected?.label ?? placeholder}
        <svg
          className={`h-3.5 w-3.5 shrink-0 opacity-60 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open &&
        position &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="listbox"
            aria-label={ariaLabel}
            onKeyDown={onMenuKeyDown}
            style={{ position: "fixed", top: position.top, left: position.left, minWidth: position.minWidth }}
            className="animate-fade-up z-[120] rounded-2xl border border-border/60 bg-surface p-1.5 shadow-[0_16px_40px_-16px_rgba(var(--shadow-color),0.35)]"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    buttonRef.current?.focus();
                  }}
                  className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-[13px] outline-none transition hover:bg-secondary focus-visible:bg-secondary ${
                    hasDots ? "justify-start text-left" : "justify-center text-center"
                  } ${index > 0 ? "border-t border-border/40" : ""} ${
                    isSelected ? "font-semibold text-[#7c3aed] dark:text-[#c4b5fd]" : "text-foreground/70"
                  }`}
                >
                  {option.dot && <span className={`h-2 w-2 shrink-0 rounded-full ${option.dot}`} />}
                  {option.label}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}
