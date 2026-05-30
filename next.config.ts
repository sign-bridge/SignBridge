import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["pose-viewer"],
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      crypto: false,
    };
    return config;
  },
};

export default nextConfig;
