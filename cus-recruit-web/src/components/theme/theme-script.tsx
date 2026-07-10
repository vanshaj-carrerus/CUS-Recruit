import { THEME_STORAGE_KEY } from "@/lib/theme";

export function ThemeScript() {
  const script = `
    (function () {
      try {
        var key = ${JSON.stringify(THEME_STORAGE_KEY)};
        var stored = localStorage.getItem(key);
        var systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        var preference = stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
        var resolved = preference === "system" ? (systemDark ? "dark" : "light") : preference;
        document.documentElement.classList.toggle("dark", resolved === "dark");
        document.documentElement.dataset.theme = preference;
        document.documentElement.style.colorScheme = resolved;
      } catch (e) {}
    })();
  `;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
