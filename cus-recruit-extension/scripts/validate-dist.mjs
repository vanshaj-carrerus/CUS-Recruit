import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const htmlPath = resolve("dist/src/sidepanel/index.html");
const swPath = resolve("dist/service-worker-loader.js");
const manifestPath = resolve("dist/manifest.json");

function assertReadable(path, label) {
  if (!existsSync(path)) {
    throw new Error(`[validate-dist] Missing ${label}: ${path}`);
  }
  const buf = readFileSync(path);
  if (buf.length === 0 || buf.every((b) => b === 0)) {
    throw new Error(
      `[validate-dist] ${label} is empty/corrupt (null bytes). Delete dist and run build again.`,
    );
  }
  const text = buf.toString("utf8");
  if (label.includes("html") && !text.includes("<!doctype html>")) {
    throw new Error(`[validate-dist] ${label} is not valid HTML`);
  }
  if (label.includes("service-worker") && !text.includes("import")) {
    throw new Error(`[validate-dist] ${label} is not a valid service worker loader`);
  }
  console.log(`[validate-dist] OK ${label} (${buf.length} bytes)`);
}

assertReadable(manifestPath, "manifest.json");
assertReadable(htmlPath, "sidepanel html");
assertReadable(swPath, "service-worker loader");
console.log("[validate-dist] Extension dist looks healthy.");
