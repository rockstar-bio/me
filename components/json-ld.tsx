import { profile, socials } from "@/content/profile"

/** Structured data. `<` is escaped so content can never close the script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }}
    />
  )
}

export const personSchema = {
  "@type": "Person",
  "@id": `${profile.url}/#person`,
  name: profile.name,
  url: profile.url,
  image: `${profile.url}${profile.avatar}`,
  description: profile.bio,
  sameAs: socials.filter((social) => social.href.startsWith("http")).map((social) => social.href),
}
