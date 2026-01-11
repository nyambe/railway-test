import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@emma-legal/shared",
    "@emma-legal/db",
    "@emma-legal/queue",
    "@emma-legal/trpc",
  ],
};

export default nextConfig;
