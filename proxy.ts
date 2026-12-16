import { NextResponse, type NextRequest } from "next/server"

const COOKIE = "color-scheme"
const YEAR = 60 * 60 * 24 * 365

/**
 * The site defaults to dark. rockin keeps the theme in a cookie, so a first-time
 * visitor gets `color-scheme=dark` before the page renders. A saved choice wins.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(COOKIE)) return NextResponse.next()

  request.cookies.set(COOKIE, "dark")
  const response = NextResponse.next({ request })
  response.cookies.set(COOKIE, "dark", { path: "/", maxAge: YEAR, sameSite: "lax" })
  return response
}

export const config = {
  // Pages only: skip Next internals, files with an extension, and the feed.
  matcher: ["/((?!_next/|api/|rss.xml|.*\\.[\\w]+$).*)"],
}
