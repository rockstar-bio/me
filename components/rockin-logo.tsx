import { useId, type SVGProps } from "react"

/** rockin's mark: a lowercase "r" cut out of a rounded square. Single colour, follows `currentColor`. */
export function RockinLogo(props: SVGProps<SVGSVGElement>) {
  const mask = useId()
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <mask id={mask}>
        <rect width="24" height="24" rx="7" fill="#fff" />
        <path d="M9 17v-5.5A3.5 3.5 0 0 1 12.5 8H15" stroke="#000" strokeWidth="2.6" strokeLinecap="round" />
      </mask>
      <rect width="24" height="24" rx="7" fill="currentColor" mask={`url(#${mask})`} />
    </svg>
  )
}
