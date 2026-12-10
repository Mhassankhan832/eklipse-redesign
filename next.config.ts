import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Remote mode serves featured images + logos from the live site's media
  // library (eklipsemagazine.fr); next/image needs the host allow-listed.
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "eklipsemagazine.fr",
        pathname: "/wp-content/uploads/**",
      },
    ],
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
