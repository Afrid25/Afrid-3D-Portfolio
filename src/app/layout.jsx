import { Inter } from "next/font/google"

import "./globals.css"
import { getSettings } from "@/lib/content/queries"
import { buildMetadata, THEME_COLOR } from "@/lib/data/seo"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })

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
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
