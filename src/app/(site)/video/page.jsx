import Link from "next/link"
import { notFound } from "next/navigation"

import { getSettings } from "@/lib/content/queries"

export const metadata = {
  title: "Video Editing | MD Afrid Foisal Opu",
  description: "Video editing work by MD Afrid Foisal Opu. Coming soon.",
  alternates: { canonical: "/video" },
  robots: { index: false, follow: true },
}

// Hidden entirely when "Show the Video Editing page" is off in /admin/settings.
export default async function VideoPage() {
  const settings = await getSettings()
  if (!settings?.showVideoPage) notFound()

  return (
    <main id="main-content" className="portfolio-wrap flex min-h-[70vh] flex-col items-start justify-center pb-16 pt-32">
      <p className="eyebrow !text-video">Video editing</p>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">Coming soon.</h1>
      <p className="mt-4 max-w-xl leading-7 text-muted">
        I’m putting together a showcase of my edits and Shorts. Check back soon.
      </p>
      <Link href="/#projects" className="btn-primary mt-8 !bg-video hover:!bg-video/85">
        See my web projects
      </Link>
    </main>
  )
}
