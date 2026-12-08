import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

import { getSettings } from "@/lib/content/queries"
import { SITE_URL } from "@/lib/data/seo"

// 1200×630 share cards for the opengraph-image routes. Satori cannot read CSS
// variables, so the Midnight Navy tokens from globals.css are repeated here.
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 }
export const SHARE_IMAGE_TYPE = "image/png"

const COLORS = {
  bg: "#0b1120",
  surface: "#111827",
  border: "#263449",
  text: "#f8fafc",
  muted: "#94a3b8",
  accent: "#38bdf8",
  video: "#F5A524",
}
export const SHARE_ACCENTS = { site: COLORS.accent, video: COLORS.video }

const PHOTO = { width: 340, height: 452 }
// Fonts, read once (never fetched at request time), matching the site: Geist Bold
// (OFL: assets/fonts/OFL.txt) for the headline; Geist Regular, which ships with next/og,
// for the rest. Passing any font replaces next/og's default, so both are listed.
const HEADLINE_FONT = "Geist"
const BODY_FONT = "Geist"
const [geistBold, geistRegular] = await Promise.all([
  readFile(join(process.cwd(), "assets/fonts/Geist-Bold.ttf")),
  readFile(join(process.cwd(), "node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf")),
])
const FONTS = [
  { name: HEADLINE_FONT, data: geistBold, weight: 700, style: "normal" },
  { name: BODY_FONT, data: geistRegular, weight: 400, style: "normal" },
]
// Satori renders PNG and JPEG only (no WebP).
const SUPPORTED_PHOTO = /\.(png|jpe?g)$/i
const PHOTO_FETCH_TIMEOUT_MS = 5000

// settings.seo.ogImage as a data URL: a /public file or an https link (ImgBB).
async function loadPhoto(src) {
  if (!src || !SUPPORTED_PHOTO.test(src.split("?")[0])) return null
  try {
    if (src.startsWith("/")) {
      const data = await readFile(join(process.cwd(), "public", src))
      return `data:image/${src.endsWith(".png") ? "png" : "jpeg"};base64,${data.toString("base64")}`
    }
    const response = await fetch(src, { signal: AbortSignal.timeout(PHOTO_FETCH_TIMEOUT_MS) })
    if (!response.ok) return null
    const type = response.headers.get("content-type") || "image/jpeg"
    return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`
  } catch {
    return null
  }
}

export async function renderShareImage({ eyebrow, accent = SHARE_ACCENTS.site }) {
  const settings = await getSettings()
  const photo = await loadPhoto(settings?.seo?.ogImage)
  const domain = new URL(SITE_URL).host

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "64px 72px", background: COLORS.bg, color: COLORS.text, fontFamily: BODY_FONT }}>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: photo ? 640 : 1056 }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: accent }}>{eyebrow}</div>
          <div style={{ display: "flex", marginTop: 28, fontFamily: HEADLINE_FONT, fontWeight: 700, fontSize: 76, lineHeight: 1.05, letterSpacing: -1.5 }}>{settings?.name || domain}</div>
          {settings?.roleLine ? <div style={{ display: "flex", marginTop: 28, fontSize: 32, lineHeight: 1.35, color: COLORS.muted }}>{settings.roleLine}</div> : null}
          <div style={{ display: "flex", alignItems: "center", marginTop: 56, fontSize: 24, color: COLORS.text }}>
            <div style={{ width: 40, height: 4, marginRight: 16, background: accent, borderRadius: 9999 }} />
            {domain}
          </div>
        </div>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser
          <img src={photo} alt="" width={PHOTO.width} height={PHOTO.height} style={{ objectFit: "cover", objectPosition: "top", borderRadius: 16, border: `2px solid ${COLORS.border}`, background: COLORS.surface }} />
        ) : null}
      </div>
    ),
    { ...SHARE_IMAGE_SIZE, fonts: FONTS }
  )
}
