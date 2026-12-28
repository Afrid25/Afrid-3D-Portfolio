import Link from "next/link"

import VideoShowcase from "@/components/video/VideoShowcase"

// No overflow on this section or its parents: it would break the pinned panels (position: sticky).
export default function SelectedEdits({ videos = [] }) {
  if (!videos.length) return null

  return (
    <section id="edits" className="scroll-mt-20 bg-band py-14 md:py-20" aria-labelledby="edits-title">
      <div className="portfolio-wrap">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="edits-title">Selected edits</h2>
          <Link href="/video" className="text-link">See all videos</Link>
        </div>
        <VideoShowcase videos={videos} />
      </div>
    </section>
  )
}
