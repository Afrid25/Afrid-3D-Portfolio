import Link from "next/link"
import { notFound } from "next/navigation"

import VideoGallery from "@/components/video/VideoGallery"
import { getSettings, getVideos } from "@/lib/content/queries"
import { withThumbnails } from "@/lib/content/thumbnails.server"
import { buildVideoPageJsonLd, SITE_NAME, toJsonLdHtml } from "@/lib/data/seo"

// Indexed once there is something to show; a "coming soon" page stays out of search.
export async function generateMetadata() {
  const [settings, videos] = await Promise.all([getSettings(), getVideos()])
  const name = settings?.name
  const title = name ? `Video Editing | ${name}` : "Video Editing"
  const description = name ? `Video edits and Shorts by ${name}.` : "Video edits and Shorts."
  return {
    title,
    description,
    alternates: { canonical: "/video" },
    openGraph: { type: "website", locale: "en_US", url: "/video", title, description, siteName: SITE_NAME },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: videos.length > 0, follow: true },
  }
}

// Hidden entirely when "Show the Video Editing page" is off in /admin/settings.
export default async function VideoPage() {
  const [settings, storedVideos] = await Promise.all([getSettings(), getVideos()])
  if (!settings?.showVideoPage) notFound()
  // Chosen thumbnails (custom → best YouTube size) for the cards, the modal poster and JSON-LD.
  const videos = await withThumbnails(storedVideos)
  const jsonLd = buildVideoPageJsonLd(settings, videos)

  return (
    <main id="main-content" className="portfolio-wrap min-h-[70vh] pb-16 pt-28 md:pt-32">
      {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdHtml(jsonLd) }} /> : null}
      <p className="eyebrow !text-video">Video editing</p>
      {videos.length ? (
        <>
          <h1 className="mt-4">Edits and Shorts.</h1>
          <p className="mt-4 max-w-xl leading-7 text-muted">A selection of my video editing work. Tap a video to play it here.</p>
          <VideoGallery videos={videos} />
        </>
      ) : (
        <>
          <h1 className="mt-6">Coming soon.</h1>
          <p className="mt-4 max-w-xl leading-7 text-muted">I’m putting together a showcase of my edits and Shorts. Check back soon.</p>
          <Link href="/#projects" className="btn-primary mt-8 !bg-video hover:!bg-video/85">
            See my web projects
          </Link>
        </>
      )}
    </main>
  )
}
