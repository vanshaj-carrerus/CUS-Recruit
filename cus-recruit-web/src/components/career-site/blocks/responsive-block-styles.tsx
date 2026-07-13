import type { CSSProperties, ReactNode } from "react";

import type { CareerSiteBlock, ViewportMode } from "@/lib/career-site/types";
import {
  blockStyleClassName,
  buildResponsiveBlockCss,
  hasViewportStyleOverrides,
  resolveBlockStyles,
  stylesToCss,
} from "@/lib/career-site/utils";

/**
 * Resolve styles for builder preview (viewport-aware cascade in JS).
 * For public pages, prefer page-level collectResponsiveBlocksCss + class names.
 */
export function getBlockCss(
  block: Pick<CareerSiteBlock, "styles" | "stylesByViewport">,
  viewport?: ViewportMode | null,
): CSSProperties {
  if (viewport) {
    return stylesToCss(resolveBlockStyles(block, viewport));
  }
  return stylesToCss(block.styles ?? {});
}

export function ResponsiveBlockStyles({
  block,
  children,
}: {
  block: Pick<
    CareerSiteBlock,
    "id" | "styles" | "stylesByViewport" | "content" | "contentByViewport"
  >;
  children: (props: {
    className: string;
    style: CSSProperties;
  }) => ReactNode;
}) {
  const className = blockStyleClassName(block.id);
  const css = buildResponsiveBlockCss(block);
  const hasOverrides = hasViewportStyleOverrides(block);

  const style = hasOverrides ? {} : stylesToCss(block.styles ?? {});
  const classNames = hasOverrides ? className : "";

  return (
    <>
      {hasOverrides && css ? (
        <style dangerouslySetInnerHTML={{ __html: css }} />
      ) : null}
      {children({ className: classNames, style })}
    </>
  );
}
