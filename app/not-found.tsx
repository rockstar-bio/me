import Link from "next/link"

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col justify-center gap-4 px-5">
      <p className="text-sm text-muted-foreground">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">This page doesn&apos;t exist.</h1>
      <Link href="/" className="inline-flex min-h-11 items-center self-start underline underline-offset-4">
        Back to the profile
      </Link>
    </main>
  )
}
