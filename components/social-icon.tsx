import { Envelope, Globe, LogoGithub, LogoLinkedin } from "rockin/gravity"

import type { Social } from "@/content/profile"

import { RockinLogo } from "./rockin-logo"

const icons = { github: LogoGithub, linkedin: LogoLinkedin, email: Envelope, web: Globe, ui: RockinLogo } as const

export function SocialIcon({ icon, className }: { icon: Social["icon"]; className?: string }) {
  const Icon = icons[icon]
  return <Icon aria-hidden className={className} />
}
