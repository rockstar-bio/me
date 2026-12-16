/**
 * The layout passes rockin a fixed cookie so the page can be prerendered. This runs
 * right after rockin's own script, before first paint, and applies the theme the
 * visitor actually saved. Without it, a saved light theme would flash dark first.
 */
const script = `(()=>{const m=document.cookie.match(/(?:^|; )color-scheme=(system|light|dark)(?:;|$)/);if(m)document.documentElement.setAttribute("data-color-scheme",m[1])})()`

export function ThemeScript() {
  return (
    <script
      suppressHydrationWarning
      // Only the server copy should run; React warns about client-created scripts.
      type={typeof window === "undefined" ? undefined : "text/plain"}
      dangerouslySetInnerHTML={{ __html: script }}
    />
  )
}
