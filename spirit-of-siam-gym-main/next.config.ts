import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // 75 = default for every image; 90 = shop hero banner (large photos where 75 looks soft).
    qualities: [75, 90],
  },
  partialPrefetching: true,
  turbopack: {
    // Pin the project root (a stray package-lock.json on the Desktop confuses auto-detection).
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
