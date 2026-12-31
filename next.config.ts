import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/v2", destination: "/workshop/v2", permanent: false }];
  },
  async rewrites() {
    // The AI Blueprint tools (clinic and business): standalone pages in public/, plus read-only shared links.
    return [
      { source: "/clinic-blueprint", destination: "/clinic-blueprint/app.html" },
      { source: "/clinic-blueprint/b/:id", destination: "/clinic-blueprint/app.html" },
      { source: "/business-blueprint", destination: "/business-blueprint/app.html" },
      { source: "/business-blueprint/b/:id", destination: "/business-blueprint/app.html" },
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
