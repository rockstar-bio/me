"use client"

import { usePathname, useRouter } from "next/navigation"
import { useTransition } from "react"

import { Tabs } from "rockin/ui"

import { updateTypes, type UpdateType } from "@/content/updates"

export type UpdateFilter = UpdateType | "all"

const labels: Record<UpdateFilter, string> = { all: "All", life: "Life", trip: "Trips", work: "Work" }
const filters = ["all", ...updateTypes] as const

/** Filters the updates feed. The URL (`?show=`) stays the source of truth, so a filtered view can be shared. */
export function UpdateFilters({ value }: { value: UpdateFilter }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  function select(next: UpdateFilter) {
    if (next === value) return
    startTransition(() => {
      router.replace(next === "all" ? pathname : `${pathname}?show=${next}`, { scroll: false })
    })
  }

  return (
    <Tabs
      variant="outline"
      size="sm"
      value={value}
      onValueChange={(next) => next && select(next as UpdateFilter)}
      data-pending={isPending || undefined}
      className="data-pending:opacity-70"
    >
      <Tabs.List aria-label="Filter updates" className="rounded-full bg-muted/60 p-1 [--tabs-radius:9999px]">
        {filters.map((filter) => (
          <Tabs.Tab key={filter} value={filter} className="rounded-full">
            {labels[filter]}
          </Tabs.Tab>
        ))}
      </Tabs.List>
    </Tabs>
  )
}
