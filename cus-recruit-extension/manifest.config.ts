import { defineManifest } from "@crxjs/vite-plugin";

export default defineManifest({
  manifest_version: 3,
  name: "CUS Recruit",
  description: "Source and manage candidates alongside your browsing.",
  version: "0.2.1",
  icons: {
    "16": "public/icons/icon-16.png",
    "32": "public/icons/icon-32.png",
    "48": "public/icons/icon-48.png",
    "128": "public/icons/icon-128.png",
  },
  action: {
    default_title: "CUS Recruit",
    default_icon: {
      "16": "public/icons/icon-16.png",
      "32": "public/icons/icon-32.png",
    },
  },
  side_panel: {
    default_path: "src/sidepanel/index.html",
  },
  background: {
    service_worker: "src/background/service-worker.ts",
    type: "module",
  },
  content_scripts: [
    {
      matches: [
        "https://cus-recruit.vercel.app/*",
        "http://localhost:3000/*",
      ],
      js: ["src/content/page-hook.ts"],
      run_at: "document_start",
      world: "MAIN",
    },
    {
      matches: [
        "https://cus-recruit.vercel.app/*",
        "http://localhost:3000/*",
      ],
      js: ["src/content/auth-bridge.ts"],
      run_at: "document_idle",
    },
  ],
  permissions: ["storage", "sidePanel", "cookies", "alarms", "tabs", "scripting"],
  host_permissions: [
    "https://cus-recruit.vercel.app/*",
    "http://localhost:3000/*",
  ],
});
