import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Webpack 5 / Turbopack handles workers natively.
  // No custom webpack config needed for new URL('./worker.ts', import.meta.url)
};

export default nextConfig;
