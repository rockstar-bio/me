# rockstar.bio

Personal website of Rock Star: an independent builder across software, hardware, infrastructure, and business.

Built with Next.js 16, React 19, Tailwind CSS v4, MDX and [rockin](https://github.com/rockstar-bio/rockin).

## Develop

```bash
bun install
bun run dev
```

## Content

Everything the site says lives in `content/`, separate from the pages:

- `content/profile.ts`: identity, socials, interests, about, the `/now` log, the `/uses` list.
- `content/projects.ts`: projects and their detail pages.
- `content/notes/*.mdx`: notes. Frontmatter is one `key: value` per line, values in JSON:

```mdx
---
title: "My note"
description: "One line."
published: "2026-12-17"
updated: "2026-12-20"
tags: ["infra", "postgres"]
cover: "/notes/my-note.jpg"
---
```

Adding a file adds the note to the list, search, sitemap and RSS feed.

## Check

```bash
bun run typecheck
bun run build
```
