

export const updateTypes = ["life", "trip", "work"] as const
export type UpdateType = (typeof updateTypes)[number]

export type Update = {
  /** YYYY-MM-DD */
  date: string
  type: UpdateType
  title: string
  text?: string
  place?: string
  photos?: readonly string[]
  link?: { label: string; href: string }
}

export const updates: readonly Update[] = [
  {
    date: "2026-12-17",
    type: "work",
    title: "Launched rockstar.bio",
    text: "A simple home for what I'm up to: life, trips, and the things I build.",
  },
]
