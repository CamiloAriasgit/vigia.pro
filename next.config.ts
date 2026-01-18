import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    // @ts-ignore: reactCompiler is valid in Next.js 15 but types may lag
    reactCompiler: true,
  },
};

export default nextConfig;