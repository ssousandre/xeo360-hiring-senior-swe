import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: {
      "@api": path.resolve(__dirname, "../api/src"),
    },
  },
};

export default nextConfig;
