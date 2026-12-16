export const profile = {
  name: "Rock Star",
  /** The name as shown on the page, tab and share cards. */
  displayName: "Rock Star 💕",
  url: "https://rockstar.bio",
  avatar: "/avatar.jpg",
  headline: "Software & Hardware",
  location: "India",
  bio: "I build things that solve real problems, from software and infrastructure to hardware and businesses.",
  about: [
    "I work across software, hardware, infrastructure, and business. I like understanding how things work, finding the problem, and building something people can actually use.",
    "I design and build apps, platforms, and tools end to end. Outside of that I make open-source tools, self-host what I can, and keep this page as a log of life, trips, and work.",
  ],
} as const

export type Social = { label: string; href: string; icon: "github" | "linkedin" | "email" | "web" | "ui" }

/** Verified links only. Add LinkedIn and email once confirmed. */
export const socials: readonly Social[] = [
  { label: "GitHub", href: "https://github.com/rockstar-bio", icon: "github" },
  // rockin docs + playground (coming soon).
  { label: "rockin", href: "https://ui.rockstar.bio", icon: "ui" },
  // { label: "Email", href: "mailto:…@rockstar.bio", icon: "email" },
]

export type Project = { name: string; description: string; href: string; status?: string }

export const projects: readonly Project[] = [
  { name: "KD Power", description: "Mobile spare-parts commerce, POS and apps", href: "https://kdpower.in" },
  { name: "Fix iT Rock", description: "Mobile repair resources, firmware and tools", href: "https://fixitrock.com" },
  {
    name: "Space",
    description: "Open-source platform for firmware and repair files",
    href: "https://space.rockstar.bio",
    status: "In development",
  },
  { name: "rockin", description: "Open-source React UI library", href: "https://github.com/rockstar-bio/rockin" },
]
