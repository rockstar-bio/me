import Link from "next/link"
import type { ComponentProps } from "react"

import { Button } from "rockin/ui"

type LinkButtonProps = Omit<ComponentProps<typeof Button>, "render" | "nativeButton"> & {
  href: string
}

const isExternal = (href: string) => /^(https?:|mailto:)/.test(href)

/**
 * rockin's Button rendered as a link. `buttonVariants` is client-only in rockin,
 * so server components style links through Button's `render` prop instead.
 */
export function LinkButton({ href, children, ...props }: LinkButtonProps) {
  const external = isExternal(href)
  return (
    <Button
      {...props}
      nativeButton={false}
      render={
        external ? (
          <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} />
        ) : (
          <Link href={href} />
        )
      }
    >
      {children}
    </Button>
  )
}
