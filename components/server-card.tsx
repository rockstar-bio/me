"use client"

import { useCallback, useState, type ComponentType, type SVGProps } from "react"

import { cn } from "rockin/cn"
import { Clock, Cpu, Cpus, HardDrive } from "rockin/gravity"

import type { ServerStats } from "@/lib/server-stats"

/** Matches the server's 5-minute cache. */
const REFRESH_MS = 5 * 60_000

type Icon = ComponentType<SVGProps<SVGSVGElement>>

function formatUptime(seconds: number) {
  const days = Math.floor(seconds / 86_400)
  const hours = Math.floor((seconds % 86_400) / 3_600)
  const minutes = Math.floor((seconds % 3_600) / 60)
  if (days > 0) return { value: `${days}d ${hours}h`, label: `${days} days ${hours} hours` }
  if (hours > 0) return { value: `${hours}h ${minutes}m`, label: `${hours} hours ${minutes} minutes` }
  return { value: `${minutes}m`, label: `${minutes} minutes` }
}

function Tile({
  icon: Icon,
  label,
  value,
  detail,
  percent,
}: {
  icon: Icon
  label: string
  value: string
  detail: string
  /** 0–100 for a usage bar; omitted for values that aren't a share of a whole. */
  percent?: number
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-muted/50 p-4">
      <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Icon aria-hidden className="size-3.5" />
        {label}
      </p>
      <div className="flex flex-col gap-0.5">
        <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
        <p className="font-mono text-xs text-muted-foreground tabular-nums">{detail}</p>
      </div>
      {percent === undefined ? (
        <div aria-hidden className="h-1" />
      ) : (
        <div
          role="meter"
          aria-label={`${label} usage`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          className="h-1 overflow-hidden rounded-full bg-foreground/10"
        >
          <div
            className={cn(
              "h-full rounded-full bg-foreground transition-[width] duration-200 ease-out motion-reduce:transition-none",
              percent >= 90 && "bg-destructive",
            )}
            style={{ width: `${Math.min(100, percent)}%` }}
          />
        </div>
      )}
    </div>
  )
}

/**
 * Live VPS stats: CPU, RAM, Disk and Uptime. Starts from the server-rendered reading
 * and quietly refreshes while the tab is visible; a failed refresh keeps the last one.
 */
export function ServerCard({ initial }: { initial: ServerStats }) {
  const [stats, setStats] = useState(initial)

  // The poll lives with the element: it starts on mount and stops on unmount.
  const live = useCallback((node: HTMLElement | null) => {
    if (!node) return
    let controller: AbortController | undefined

    const refresh = async () => {
      if (document.hidden) return
      controller?.abort()
      controller = new AbortController()
      try {
        const response = await fetch("/api/server", { signal: controller.signal })
        if (response.ok) setStats((await response.json()) as ServerStats)
      } catch {
        // Keep showing the last reading.
      }
    }

    const poll = setInterval(refresh, REFRESH_MS)
    const onVisible = () => {
      if (!document.hidden) void refresh()
    }
    document.addEventListener("visibilitychange", onVisible)

    return () => {
      clearInterval(poll)
      controller?.abort()
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [])

  const uptime = formatUptime(stats.uptimeSeconds)

  return (
    <section ref={live} aria-labelledby="server-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="server-title" className="text-sm font-medium text-muted-foreground">
          Server
        </h2>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <span aria-hidden className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          <span className="font-medium text-foreground">Online</span>
          <span aria-hidden>·</span>
          Self-hosted VPS · India · {stats.apps} {stats.apps === 1 ? "app" : "apps"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.cpuPercent !== null && (
          <Tile icon={Cpu} label="CPU" value={`${stats.cpuPercent}%`} detail="in use" percent={stats.cpuPercent} />
        )}
        {stats.memory && (
          <Tile
            icon={Cpus}
            label="RAM"
            value={`${stats.memory.usedGb} GB`}
            detail={`of ${stats.memory.totalGb} GB`}
            percent={(stats.memory.usedGb / stats.memory.totalGb) * 100}
          />
        )}
        {stats.disk && (
          <Tile
            icon={HardDrive}
            label="Disk"
            value={`${stats.disk.usedGb} GB`}
            detail={`of ${stats.disk.totalGb} GB`}
            percent={(stats.disk.usedGb / stats.disk.totalGb) * 100}
          />
        )}
        <Tile icon={Clock} label="Uptime" value={uptime.value} detail="since boot" />
      </div>
      <p className="sr-only">Uptime {uptime.label}.</p>
    </section>
  )
}
