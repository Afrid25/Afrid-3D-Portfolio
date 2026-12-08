"use client"

import { useState } from "react"
import { FaPlay } from "react-icons/fa6"

import YouTubeThumbnail from "@/components/ui/YouTubeThumbnail"

const YOUTUBE_ID_PATTERN = /^[\w-]{11}$/

const RATIOS = {
  "16:9": { box: "aspect-video w-full", sizes: "(max-width: 767px) 100vw, 720px" },
  // YouTube's 16:9 thumbnail cropped into 9:16 renders ~3.2× the box width.
  "9:16": { box: "mx-auto aspect-[9/16] w-full max-w-[360px]", sizes: "(max-width: 767px) 80vw, 360px", youtubeSizes: "(max-width: 767px) 253vw, 1138px" },
}

function embedUrl(id) {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`
}

// Lightweight YouTube player: shows the thumbnail and a play button, and only
// loads the (privacy-enhanced) YouTube iframe after a click. isAutoPlay starts
// the iframe at once (e.g. inside a modal the visitor just opened). The thumbnail
// (custom or the best YouTube size) stays underneath as a poster while it loads.
export default function LiteYouTube({ id, title, thumbnail, ratio = "16:9", isAutoPlay = false }) {
  const [isPlaying, setIsPlaying] = useState(isAutoPlay)
  const layout = RATIOS[ratio] || RATIOS["16:9"]

  if (!YOUTUBE_ID_PATTERN.test(id || "")) return null

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-border bg-raised ${layout.box}`}>
      {isPlaying ? (
        <>
          <YouTubeThumbnail id={id} src={thumbnail} sizes={layout.sizes} youtubeSizes={layout.youtubeSizes} />
          <iframe
          src={embedUrl(id)}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
          />
        </>
      ) : (
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          aria-label={`Play video: ${title}`}
          className="group absolute inset-0 h-full w-full"
        >
          <YouTubeThumbnail id={id} src={thumbnail} sizes={layout.sizes} youtubeSizes={layout.youtubeSizes} />
          <span className="absolute inset-0 grid place-items-center bg-bg/30">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-accent text-xl text-on-accent group-hover:bg-accent-hover">
              <FaPlay aria-hidden="true" className="translate-x-0.5" />
            </span>
          </span>
        </button>
      )}
    </div>
  )
}
