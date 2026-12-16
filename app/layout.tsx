import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import { cn } from "rockin/cn"
import { Layout } from "rockin/layout"

import { ThemeScript } from "@/components/theme-script"
import { profile } from "@/content/profile"

import "./globals.css"

const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: { default: profile.displayName, template: `%s · ${profile.displayName}` },
  description: profile.bio,
  applicationName: "rockstar.bio",
  authors: [{ name: profile.name, url: profile.url }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: "rockstar.bio",
    title: profile.displayName,
    description: profile.bio,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: profile.displayName, description: profile.bio },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html 
      data-scroll-behavior="smooth"
    lang="en" suppressHydrationWarning className={cn(sans.variable, mono.variable, "antialiased")}>
      <body className="root flex min-h-dvh flex-col font-sans antialiased">
        {/* A fixed cookie keeps cookies() out of the root layout, so the page can be prerendered.
            ThemeScript then applies the visitor's saved theme before first paint. */}
        <Layout cookie="color-scheme=dark">
          <ThemeScript />
          <div className="app-container">{children}</div>
        </Layout>
      </body>
    </html>
  )
}
