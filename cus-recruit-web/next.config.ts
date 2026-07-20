import path from "path";
import { fileURLToPath } from "url";
import type { NextConfig } from "next";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    root: projectRoot,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "www.teamtailor.com", pathname: "/images/**" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  // Zoom Client View needs COOP/COEP for SharedArrayBuffer.
  // Use credentialless so Zoom CDN assets can load under React 19 isolation page.
  async headers() {
    const zoomHeaders = [
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
    ];
    return [
      { source: "/interview/:path*", headers: zoomHeaders },
      { source: "/zoom-meeting.html", headers: zoomHeaders },
    ];
  },
};

export default nextConfig;
