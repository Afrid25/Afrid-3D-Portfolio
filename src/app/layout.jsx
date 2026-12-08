import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { getSettings } from "@/lib/content/queries"
import { buildMetadata, THEME_COLOR } from "@/lib/data/seo"

// Self-hosted by next/font (no request to Google at runtime). The CSS variables feed
// Tailwind's font-sans / font-mono (tailwind.config.js), used by the whole site and /admin.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" })
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" })

// Title, description and share image are edited in /admin/settings.
export async function generateMetadata() {
  return buildMetadata(await getSettings())
}

export const viewport = {
  themeColor: THEME_COLOR,
  viewportFit: "cover",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
