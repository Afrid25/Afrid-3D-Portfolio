// Video thumbnails (client-safe). Order: custom thumbnail → YouTube maxres → sd → hq.
// hqdefault (480×360) exists for every video; maxres and sd are missing on some.
export const YOUTUBE_THUMB_QUALITIES = ["maxresdefault", "sddefault", "hqdefault"]

// YouTube's stand-in for a missing size is a 120×90 grey image (served with a 404).
export const YOUTUBE_PLACEHOLDER_MAX_WIDTH = 120

export function youtubeThumbUrl(youtubeId, quality = "hqdefault") {
  return `https://i.ytimg.com/vi/${youtubeId}/${quality}.jpg`
}

export function isYoutubeThumb(src) {
  return String(src || "").startsWith("https://i.ytimg.com/")
}

// Sources to try in order, starting at `src` (the thumbnail chosen on the server).
// A YouTube src skips the larger sizes already known to be missing.
export function thumbnailCandidates(youtubeId, src) {
  const youtube = YOUTUBE_THUMB_QUALITIES.map((quality) => youtubeThumbUrl(youtubeId, quality))
  if (!src) return youtube
  const index = youtube.indexOf(src)
  return index >= 0 ? youtube.slice(index) : [src, ...youtube]
}
