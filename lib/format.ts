import { profile } from "@/content/profile"

/** "2026-12-17" → "17 Dec 2026". Dates are calendar dates, so format in UTC. */
export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  )
}

export const absoluteUrl = (pathname: string) => new URL(pathname, profile.url).toString()

/** Address shown for a link, e.g. "github.com/rockstar-bio/rockin". */
export const displayHost = (href: string) => {
  const url = new URL(href)
  return url.host.replace(/^www\./, "") + url.pathname.replace(/\/$/, "")
}
