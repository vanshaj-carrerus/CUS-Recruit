import Image from "next/image";

/**
 * Official CUS Recruit logo.
 *
 * - `tone="auto"` swaps to the white-wordmark version in dark mode.
 * - `tone="light"` always uses the dark wordmark (for pages with a fixed white background).
 * - `tone="dark"` always uses the white wordmark (for fixed dark backgrounds).
 * - `markOnly` renders just the globe icon.
 *
 * Size it with a height class, e.g. `className="h-8"` — the width follows the aspect ratio.
 */
export function BrandLogo({
  tone = "auto",
  markOnly = false,
  className = "h-8",
  priority = false,
}: {
  tone?: "auto" | "light" | "dark";
  markOnly?: boolean;
  className?: string;
  priority?: boolean;
}) {
  if (markOnly) {
    return (
      <Image
        src="/brand/cus-recruit-mark.png"
        alt="CUS Recruit"
        width={212}
        height={220}
        priority={priority}
        className={`w-auto object-contain ${className}`}
      />
    );
  }

  const light = (
    <Image
      src="/brand/cus-recruit-logo.png"
      alt="CUS Recruit"
      width={1200}
      height={220}
      priority={priority}
      className={`w-auto object-contain ${tone === "auto" ? "dark:hidden" : ""} ${className}`}
    />
  );
  const dark = (
    <Image
      src="/brand/cus-recruit-logo-dark.png"
      alt="CUS Recruit"
      width={1200}
      height={220}
      priority={priority}
      className={`w-auto object-contain ${tone === "auto" ? "hidden dark:block" : ""} ${className}`}
    />
  );

  if (tone === "light") return light;
  if (tone === "dark") return dark;
  return (
    <>
      {light}
      {dark}
    </>
  );
}
