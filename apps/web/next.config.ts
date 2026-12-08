import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@snbt/shared", "@snbt/ai-client"],
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
