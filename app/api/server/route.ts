import { getServerStats } from "@/lib/server-stats"

/**
 * Public, numbers-only server stats for the profile card. The reading is cached
 * for 5 minutes with `use cache` (see getServerStats); s-maxage lets Cloudflare or any
 * shared cache in front answer repeat visitors too.
 */
export async function GET() {
  const stats = await getServerStats()
  if (!stats) {
    return Response.json({ error: "Server stats are unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
  return Response.json(stats, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600" },
  })
}
