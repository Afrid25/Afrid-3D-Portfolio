"use client"

import Image from "next/image"
import { useState } from "react"
import { FaYoutube } from "react-icons/fa6"

import { isYoutubeThumb, thumbnailCandidates, YOUTUBE_PLACEHOLDER_MAX_WIDTH, youtubeThumbUrl } from "@/lib/content/thumbnails"

// Video thumbnail with automatic fallbacks. `src` is the thumbnail chosen on the server
// (custom → maxres → sd → hq, lib/content/thumbnails.server.js); if it fails to load, or
// YouTube answers with its 120×90 placeholder, the next size is tried. When none works a
// neutral placeholder is shown instead of a broken image. object-cover crops Shorts (9:16)
// and 16:9 frames to the box without stretching. The parent must be `relative` with a
// fixed aspect ratio. YouTube thumbnails are always 16:9, so in a 9:16 box (Shorts) the
// cover crop renders them ~3.2× wider than the box: pass that in `youtubeSizes` so the
// browser fetches a sharp enough file. Custom thumbnails use `sizes`.
// A custom thumbnail on another host can hang for seconds before it fails, so YouTube's own
// thumbnail lies under it: the box is never empty while waiting.
export default function YouTubeThumbnail({ id, src, sizes, youtubeSizes, alt = "" }) {
  const candidates = thumbnailCandidates(id, src)
  const sourceKey = candidates.join("|")
  const [attempt, setAttempt] = useState({ sourceKey, index: 0 })
  // A new video or thumbnail starts again from its first candidate.
  const index = attempt.sourceKey === sourceKey ? attempt.index : 0
  const current = candidates[index]

  const imageSizes = youtubeSizes && isYoutubeThumb(current) ? youtubeSizes : sizes

  const tryNext = () => setAttempt({ sourceKey, index: index + 1 })
  const handleLoad = (event) => {
    if (isYoutubeThumb(current) && event.currentTarget.naturalWidth <= YOUTUBE_PLACEHOLDER_MAX_WIDTH) tryNext()
  }

  if (!current) {
    return (
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-raised text-4xl text-border">
        <FaYoutube />
      </span>
    )
  }

  const isRemoteCustom = !isYoutubeThumb(current) && !current.startsWith("/")

  return (
    <>
      {isRemoteCustom ? <Image src={youtubeThumbUrl(id)} alt="" fill sizes={youtubeSizes || sizes} className="object-cover" /> : null}
      <Image key={current} src={current} alt={alt} fill sizes={imageSizes} className="object-cover" onError={tryNext} onLoad={handleLoad} />
    </>
  )
}
