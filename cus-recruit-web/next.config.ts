import path from "path";
import { fileURLToPath } from "url";
import type { NextConfig } from "next";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ["@zoom/meetingsdk"],
  turbopack: {
    root: projectRoot,
  },
  // Required for Zoom Meeting SDK WebAssembly / SharedArrayBuffer
  async headers() {
    return [
      {
        source: "/interview/:path*",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
        ],
      },
    ];
  },
};

export default nextConfig;
