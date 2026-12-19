import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/bt-build',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;