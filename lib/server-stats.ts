import { uptime } from "node:os"

import { cacheLife, cacheTag } from "next/cache"

/**
 * Live stats for the VPS this site runs on, read from Openship on the server only.
 *
 * Cached with `use cache` for 5 minutes: however many people are watching, Openship
 * is asked at most once per window. The token never leaves the server; visitors
 * only see the numbers below. Uptime comes from the host kernel: this site runs in a
 * container on the same VPS, and containers share the host's /proc/uptime.
 *
 * Env (set on the deployment, never in the repo):
 *   OPENSHIP_API_URL    e.g. https://vps.rockstar.bio/api/proxy  (Openship API base)
 *   OPENSHIP_TOKEN      read-only API token (server:read)
 *   OPENSHIP_SERVER_ID  the server's id in Openship
 *   OPENSHIP_ORG_ID     optional workspace id, sent as X-Organization-Id
 *   OPENSHIP_USAGE_PATH optional, defaults to /api/system/servers/{id}/usage
 */

export type ServerStats = {
  online: true
  cpuPercent: number | null
  memory: { usedGb: number; totalGb: number } | null
  disk: { usedGb: number; totalGb: number } | null
  apps: number
  /** Seconds since the VPS booted. */
  uptimeSeconds: number
}

const TIMEOUT_MS = 4_000

/** Last good reading in this process, served while Openship is slow or down. */
let lastGood: ServerStats | null = null

const config = () => {
  const base = process.env.OPENSHIP_API_URL
  const token = process.env.OPENSHIP_TOKEN
  const serverId = process.env.OPENSHIP_SERVER_ID
  if (!base || !token || !serverId) return undefined
  const path = (process.env.OPENSHIP_USAGE_PATH ?? "/api/system/servers/{id}/usage").replace("{id}", encodeURIComponent(serverId))
  // Join as text: new URL("/api/...", base) would drop a base path such as /api/proxy.
  return { url: `${base.replace(/\/+$/, "")}${path}`, token, org: process.env.OPENSHIP_ORG_ID }
}

const num = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : null)
const gb = (mb: number) => Math.round((mb / 1024) * 10) / 10

/** Keep only what the card shows. Unknown or missing fields become null, never a crash. */
function toStats(raw: unknown): ServerStats | null {
  if (!raw || typeof raw !== "object") return null
  const data = raw as Record<string, unknown>
  if (data.available === false) return null

  const memUsed = num(data.memoryUsedMb)
  const memFree = num(data.memoryAvailableMb)
  const diskUsed = num(data.diskUsedMb)
  const diskTotal = num(data.diskTotalMb)
  const cpu = num(data.cpuPercent)

  return {
    online: true,
    cpuPercent: cpu === null ? null : Math.min(100, Math.max(0, Math.round(cpu))),
    memory: memUsed !== null && memFree !== null ? { usedGb: gb(memUsed), totalGb: gb(memUsed + memFree) } : null,
    disk: diskUsed !== null && diskTotal !== null ? { usedGb: gb(diskUsed), totalGb: gb(diskTotal) } : null,
    apps: Array.isArray(data.projects) ? data.projects.length : 0,
    uptimeSeconds: Math.round(uptime()),
  }
}

/**
 * The latest stats, at most about 5 minutes old. If Openship fails, the last good
 * reading is returned; null when there never was one or the env is not set.
 */
export async function getServerStats(): Promise<ServerStats | null> {
  "use cache"
  // Lives in the prerendered page and refreshes in the background every 5 minutes.
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 })
  cacheTag("server-stats")

  const cfg = config()
  if (!cfg) return null
  try {
    const response = await fetch(cfg.url, {
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        Accept: "application/json",
        ...(cfg.org && { "X-Organization-Id": cfg.org, "X-Openship-Scope": "fixed" }),
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) throw new Error(`Openship usage request failed: ${response.status}`)
    lastGood = toStats(await response.json()) ?? lastGood
  } catch (error) {
    console.error("[server-stats]", error instanceof Error ? error.message : error)
  }
  return lastGood
}
