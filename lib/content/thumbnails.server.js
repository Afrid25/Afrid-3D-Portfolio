import { unstable_cache } from "next/cache"

import { SETTINGS_TAG } from "@/lib/content/collections"
import { YOUTUBE_THUMB_QUALITIES, youtubeThumbUrl } from "@/lib/content/thumbnails"

const ONE_DAY = 60 * 60 * 24
const CHECK_TIMEOUT_MS = 4000

// The largest YouTube thumbnail that exists: missing sizes answer 404. Falls back to
// hqdefault (always there) on any error, so a slow YouTube never breaks a build.
async function bestYoutubeThumb(youtubeId) {
  for (const quality of YOUTUBE_THUMB_QUALITIES.slice(0, -1)) {
    const url = youtubeThumbUrl(youtubeId, quality)
    try {
      const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(CHECK_TIMEOUT_MS) })
      if (response.ok) return url
    } catch {
      // Network error or timeout: try the next size.
    }
  }
  return youtubeThumbUrl(youtubeId)
}

// Cached for a day per video; saving a video or the settings in /admin refreshes it.
const cachedBestYoutubeThumb = unstable_cache(bestYoutubeThumb, ["youtube-thumb"], {
  revalidate: ONE_DAY,
  tags: ["videos", SETTINGS_TAG],
})

// The thumbnail to show and to put in structured data: custom first, else the best YouTube size.
export async function chooseThumbnail({ youtubeId, thumbnail }) {
  if (thumbnail) return thumbnail
  if (!youtubeId) return ""
  return cachedBestYoutubeThumb(youtubeId)
}

export function withThumbnails(videos) {
  return Promise.all(videos.map(async (video) => ({ ...video, thumbnail: await chooseThumbnail(video) })))
}

export function introThumbnail(settings) {
  return chooseThumbnail({ youtubeId: settings?.introVideoYoutubeId, thumbnail: settings?.introVideoThumbnail })
}
