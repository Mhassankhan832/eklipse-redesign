import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // NOTE: cacheComponents is intentionally OFF: with it enabled, Next 16
  // serves unknown slugs (incl. the deleted /blog) as HTTP 200 shells
  // around the not-found UI (soft 404). With it off, notFound() answers
  // a real 404 — and dynamicParams=false below enforces it.
  // Remote mode serves featured images + logos from the live site's media
  // library (eklipsemagazine.fr); next/image needs the host allow-listed.
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "eklipsemagazine.fr",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
        pathname: "/photos/**",
      },
    ],
    // SANDBOX ONLY: this VM resolves eklipsemagazine.fr / images.pexels.com
    // to private IPs (198.18.x.x), and Next 16's image optimizer refuses
    // such upstreams (SSRF guard). Set EKLIPSE_ALLOW_LOCAL_IP=1 ONLY for
    // local QA on this sandbox. NEVER set it in production/Vercel, where
    // the hosts resolve to public IPs and the guard stays on.
    dangerouslyAllowLocalIP:
      process.env.EKLIPSE_ALLOW_LOCAL_IP === "1",
  },
  // Canonical URLs use a trailing slash (DESIGN_SYSTEM §7 / SEO).
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Security headers — the Txemalon 3d-portfolio pattern.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
