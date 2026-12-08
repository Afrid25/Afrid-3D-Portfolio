import Link from "next/link"

import Footer from "@/components/footer/Footer"
import Navbar from "@/components/navbar/Navbar"
import { getSettings } from "@/lib/content/queries"

export async function generateMetadata() {
  const settings = await getSettings()
  return {
    title: settings?.name ? `Page not found | ${settings.name}` : "Page not found",
    robots: { index: false, follow: true },
  }
}

// Shown for any URL that does not match a route
export default async function NotFound() {
  const settings = await getSettings()

  return (
    <>
    <Navbar resumeUrl={settings?.resumeUrl} showVideoPage={Boolean(settings?.showVideoPage)} />
    <main id="main-content" className="portfolio-wrap flex min-h-[70vh] flex-col items-start justify-center pb-16 pt-32">
      <p className="eyebrow">404</p>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">Page not found.</h1>
      <p className="mt-4 max-w-xl leading-7 text-muted">
        The page you’re looking for doesn’t exist or has moved.
      </p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/" className="btn-primary">Back to home</Link>
        <Link href="/#contact" className="btn-secondary">Contact me</Link>
      </div>
    </main>
    <Footer settings={settings} />
    </>
  )
}
