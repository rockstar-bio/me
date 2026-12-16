import { Suspense } from "react"
import { cacheLife } from "next/cache"
import Image from "next/image"

import { cn } from "rockin/cn"
import { ArrowUpRight, MapPin } from "rockin/gravity"
import { ThemeToggle } from "rockin/ui"

import { JsonLd, personSchema } from "@/components/json-ld"
import { ServerCard } from "@/components/server-card"
import { SocialIcon } from "@/components/social-icon"
import { UpdateFilters } from "@/components/update-filters"
import { profile, projects, socials } from "@/content/profile"
import { updates, updateTypes, type Update, type UpdateType } from "@/content/updates"
import { displayHost, formatDate } from "@/lib/format"
import { getServerStats } from "@/lib/server-stats"

const filterLabels: Record<Filter, string> = { all: "All", life: "Life", trip: "Trips", work: "Work" }
const typeLabels: Record<UpdateType, string> = { life: "Life", trip: "Trip", work: "Work" }

const external = { target: "_blank", rel: "noopener noreferrer" } as const

type Filter = UpdateType | "all"

const sorted = [...updates].sort((a, b) => b.date.localeCompare(a.date))

/** The page is a prerendered shell; the filtered updates and live server stats stream in. */
export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-16 px-5 pt-6 pb-20 sm:pt-10">
      <JsonLd data={{ "@type": "ProfilePage", url: profile.url, mainEntity: personSchema }} />

      <div className="flex justify-end">
        <ThemeToggle variant="ghost" className="size-11 sm:size-9" />
      </div>

      {/* Profile */}
      <header className="-mt-8 flex flex-col gap-5">
        <Image
          src={profile.avatar}
          alt={profile.name}
          width={112}
          height={112}
          priority
          className="size-28 object-contain"
        />
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">{profile.displayName}</h1>
          <p className="text-muted-foreground">{profile.headline}</p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin aria-hidden className="size-3.5" />
            {profile.location}
          </p>
        </div>
        <p className="text-lg leading-relaxed text-pretty">{profile.bio}</p>
        <ul className="flex flex-wrap gap-2">
          {socials.map((social) => (
            <li key={social.href}>
              <a
                href={social.href}
                {...(social.href.startsWith("http") && external)}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-4 text-sm transition-colors duration-150 hover:bg-muted motion-reduce:transition-none sm:h-9"
              >
                <SocialIcon icon={social.icon} className="size-4" />
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </header>

      {/* About */}
      <section aria-labelledby="about-title" className="flex flex-col gap-4">
        <h2 id="about-title" className="text-sm font-medium text-muted-foreground">
          About
        </h2>
        {profile.about.map((paragraph) => (
          <p key={paragraph} className="leading-relaxed text-pretty">
            {paragraph}
          </p>
        ))}
      </section>

      {/* Updates */}
      <section aria-labelledby="updates-title" className="flex flex-col gap-6">
        {/* Until ?show= is read, show every update: the common case, with no layout shift. */}
        <Suspense fallback={<Updates show="all" />}>
          <FilteredUpdates searchParams={searchParams} />
        </Suspense>
      </section>

      {/* Projects */}
      <section aria-labelledby="projects-title" className="flex flex-col gap-2">
        <h2 id="projects-title" className="mb-2 text-sm font-medium text-muted-foreground">
          Projects
        </h2>
        <ul className="flex flex-col">
          {projects.map((project) => (
            <li key={project.href}>
              <a
                href={project.href}
                {...external}
                className="group -mx-3 flex min-h-14 items-center justify-between gap-4 rounded-lg px-3 py-3 transition-colors duration-150 hover:bg-muted/60 motion-reduce:transition-none"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="font-medium">
                    {project.name}
                    {project.status && <span className="ml-2 text-xs font-normal text-muted-foreground">{project.status}</span>}
                  </span>
                  <span className="truncate text-sm text-muted-foreground">{project.description}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                  <span className="max-sm:hidden">{displayHost(project.href)}</span>
                  <ArrowUpRight aria-hidden className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <Suspense>
        <LiveServer />
      </Suspense>

      <footer className="border-t border-border pt-6 text-sm text-muted-foreground">
        © <Year /> {profile.displayName}
      </footer>
    </main>
  )
}

async function FilteredUpdates({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const { show } = await searchParams
  return <Updates show={(updateTypes as readonly string[]).includes(String(show)) ? (show as UpdateType) : "all"} />
}

function Updates({ show }: { show: Filter }) {
  const visible = show === "all" ? sorted : sorted.filter((update) => update.type === show)
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="updates-title" className="text-sm font-medium text-muted-foreground">
          Updates
        </h2>
        <UpdateFilters value={show} />
      </div>
      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">
          {show === "trip" ? "No trips posted yet." : `No ${filterLabels[show].toLowerCase()} updates yet.`}
        </p>
      ) : (
        <ol className="flex flex-col">
          {visible.map((update) => (
            <li key={`${update.date}-${update.title}`}>
              <UpdateItem update={update} />
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

/** Hidden until the Openship env is set, or while no reading exists yet. */
async function LiveServer() {
  const server = await getServerStats()
  return server && <ServerCard initial={server} />
}

async function Year() {
  "use cache"
  cacheLife("days")
  return new Date().getFullYear()
}

function UpdateItem({ update }: { update: Update }) {
  return (
    <article className="relative flex gap-4 pb-8 last:pb-0">
      {/* Timeline rail */}
      <div aria-hidden className="flex flex-col items-center pt-1.5">
        <span className="size-2 rounded-full bg-foreground" />
        <span className="mt-2 w-px flex-1 bg-border" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <time dateTime={update.date}>{formatDate(update.date)}</time>
          <span aria-hidden>·</span>
          <span>{typeLabels[update.type]}</span>
          {update.place && (
            <>
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden className="size-3" />
                {update.place}
              </span>
            </>
          )}
        </p>
        <h3 className="font-medium">{update.title}</h3>
        {update.text && <p className="leading-relaxed text-pretty text-muted-foreground">{update.text}</p>}
        {update.photos && update.photos.length > 0 && (
          <div className={cn("mt-1 grid gap-2", update.photos.length > 1 && "grid-cols-2")}>
            {update.photos.slice(0, 4).map((src, index) => (
              <Image
                key={src}
                src={src}
                alt={`${update.title}, photo ${index + 1}`}
                width={800}
                height={600}
                sizes="(min-width: 42rem) 320px, 50vw"
                className={cn(
                  "w-full rounded-xl border border-border object-cover",
                  update.photos!.length === 1 ? "aspect-4/3" : "aspect-square",
                )}
              />
            ))}
          </div>
        )}
        {update.link && (
          <a href={update.link.href} {...external} className="inline-flex min-h-11 items-center gap-1 self-start text-sm underline underline-offset-4 sm:min-h-0">
            {update.link.label}
            <ArrowUpRight aria-hidden className="size-3.5" />
          </a>
        )}
      </div>
    </article>
  )
}
