import type { NextConfig } from "next";
import { IMAGE_HOSTS } from "./lib/images";

const nextConfig: NextConfig = {
  // Image hosts next/image may optimize (YouTube thumbnails, Cloudinary). See lib/images.ts
  images: {
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: "https" as const, hostname })),
  },
  // Hide the "N" dev-tools button in `npm run dev` (errors still show in the terminal / browser console)
  devIndicators: false,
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
