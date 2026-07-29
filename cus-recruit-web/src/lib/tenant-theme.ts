export const DEFAULT_TENANT_THEME_COLOR = "#9333ea";

export function normalizeHexColor(color: string): string | null {
  const trimmed = color.trim();

  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }

  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }

  return null;
}

export function resolveTenantThemeColor(color?: string | null): string {
  if (!color) return DEFAULT_TENANT_THEME_COLOR;
  return normalizeHexColor(color) ?? DEFAULT_TENANT_THEME_COLOR;
}

function hexToRgb(hex: string) {
  const value = hex.slice(1);
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b]
    .map((channel) =>
      Math.round(Math.min(255, Math.max(0, channel)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

function mixWithWhite(hex: string, amount: number) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex(
    r + (255 - r) * amount,
    g + (255 - g) * amount,
    b + (255 - b) * amount,
  );
}

export function buildTenantThemeVariables(
  themeColor: string | null | undefined,
  isDark: boolean,
): Record<string, string> | undefined {
  const normalized = themeColor ? normalizeHexColor(themeColor) : null;
  if (!normalized) return undefined;

  const primary = isDark ? mixWithWhite(normalized, 0.12) : normalized;
  const accent = isDark ? mixWithWhite(normalized, 0.28) : mixWithWhite(normalized, 0.08);
  const shadow = hexToRgb(isDark ? mixWithWhite(normalized, 0.12) : normalized);

  return {
    "--primary": primary,
    "--accent": accent,
    "--ring": `rgba(${shadow.r}, ${shadow.g}, ${shadow.b}, ${isDark ? 0.28 : 0.2})`,
    "--primary-shadow": `${shadow.r}, ${shadow.g}, ${shadow.b}`,
    "--primary-foreground": "#ffffff",
  };
}
