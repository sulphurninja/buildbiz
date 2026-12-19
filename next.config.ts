import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/v2", destination: "/workshop/v2", permanent: false }];
  },
  async rewrites() {
    // Clinic & Hospital AI Blueprint: a standalone page in public/, plus read-only shared links.
    return [
      { source: "/clinic-blueprint", destination: "/clinic-blueprint/app.html" },
      { source: "/clinic-blueprint/b/:id", destination: "/clinic-blueprint/app.html" },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
