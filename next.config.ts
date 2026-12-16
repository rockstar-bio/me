import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["rockin"],
  // A package-lock.json in the home folder would otherwise be taken as the root.
  turbopack: { root: process.cwd() },
}

export default nextConfig
