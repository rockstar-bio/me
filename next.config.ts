import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["rockin"],
  // Prerender a static shell; only request-bound parts (filters, live stats) stream in.
  cacheComponents: true,
  partialPrefetching: true,
  // A package-lock.json in the home folder would otherwise be taken as the root.
  turbopack: { root: process.cwd() },
}

export default nextConfig
