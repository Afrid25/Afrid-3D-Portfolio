import { Inter } from "next/font/google"
import Script from "next/script"

import "./globals.css"
import ChatLauncher from "@/components/chatbot/ChatLauncher"
import Footer from "@/components/footer/Footer"
import MobileTabBar from "@/components/navbar/MobileTabBar"
import Navbar from "@/components/navbar/Navbar"
import {
  CLARITY_ID,
  jsonLd,
  SHARE_DESCRIPTION,
  SHARE_IMAGE,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
  THEME_COLOR,
} from "@/lib/data/seo"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })

// Static, hand-written JSON: safe to inline. "<" is escaped so the script tag can't be closed early.
const jsonLdHtml = JSON.stringify(jsonLd).replace(/</g, "\\u003c")

const clarityScript = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: "Afrid Portfolio",
  authors: [{ name: "MD AFRID FOISAL OPU" }],
  alternates: { canonical: `${SITE_URL}/` },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
  icons: { icon: { url: "/logo.svg", type: "image/svg+xml" }, apple: "/logo.svg" },
  manifest: "/site.webmanifest",
  appleWebApp: { capable: true, title: "Afrid Portfolio", statusBarStyle: "black-translucent" },
  other: { "msapplication-TileColor": THEME_COLOR, "msapplication-config": "/browserconfig.xml" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: SITE_TITLE,
    description: SHARE_DESCRIPTION,
    siteName: "Afrid Portfolio",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SHARE_DESCRIPTION,
    images: [{ url: SHARE_IMAGE.url, alt: SHARE_IMAGE.alt }],
  },
}

export const viewport = {
  themeColor: THEME_COLOR,
  viewportFit: "cover",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml }} />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <div className="relative z-0 bg-bg">
          <Navbar />
          {children}
          <Footer />
          <ChatLauncher />
          <MobileTabBar />
        </div>

        <Script id="clarity" strategy="afterInteractive">
          {clarityScript}
        </Script>
      </body>
    </html>
  )
}
