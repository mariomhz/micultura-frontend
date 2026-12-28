import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stops Next from picking a stray lockfile in a parent folder as the root.
  turbopack: { root: __dirname },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "picsum.photos" },
    ],
  },
};

export default nextConfig;
