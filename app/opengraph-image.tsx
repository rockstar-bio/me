import { readFile } from "node:fs/promises"
import path from "node:path"

import { ImageResponse } from "next/og"

import { profile, socials } from "@/content/profile"
import { displayHost } from "@/lib/format"

export const alt = `${profile.name}: ${profile.headline}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/** The share card: a profile, not a poster. Rendered once at build time. */
export default async function OpengraphImage() {
  const avatar = await readFile(path.join(process.cwd(), "public", profile.avatar))
  const avatarSrc = `data:image/jpeg;base64,${avatar.toString("base64")}`
  const links = ["rockstar.bio", ...socials.filter((s) => s.href.startsWith("http")).map((s) => displayHost(s.href))]

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#000",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 56, paddingBottom: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders a plain img */}
          <img
            src={avatarSrc}
            alt=""
            width={248}
            height={248}
            style={{ borderRadius: 9999, border: "6px solid #262626", objectFit: "cover" }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 600, letterSpacing: -3, lineHeight: 1 }}>
              {profile.displayName}
            </div>
            <div style={{ display: "flex", fontSize: 30, color: "#a3a3a3" }}>{profile.headline}</div>
            <div style={{ display: "flex", fontSize: 28, lineHeight: 1.4, color: "#e5e5e5", marginTop: 14, maxWidth: 720 }}>
              {profile.bio}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #262626",
            paddingTop: 28,
            fontSize: 24,
            color: "#a3a3a3",
          }}
        >
          <div style={{ display: "flex", gap: 28 }}>
            {links.map((link, index) => (
              <span key={link} style={{ color: index === 0 ? "#fff" : "#a3a3a3" }}>
                {link}
              </span>
            ))}
          </div>
          <span>📍 {profile.location}</span>
        </div>
      </div>
    ),
    size,
  )
}
