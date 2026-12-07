// Turns anything a person might paste into an 11-character YouTube video ID:
//   dQw4w9WgXcQ
//   https://youtu.be/dQw4w9WgXcQ?si=abc
//   https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s
//   https://www.youtube.com/shorts/dQw4w9WgXcQ
//   https://www.youtube.com/embed/dQw4w9WgXcQ  (also /live/, /v/, youtube-nocookie.com)
//   <iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" ...></iframe>
// Returns null when no valid ID is found.

const ID_PATTERN = /^[\w-]{11}$/
const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"]
const PATH_PREFIXES = ["shorts", "embed", "live", "v"]

function fromUrl(value) {
  let url
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
  } catch {
    return null
  }
  const host = url.hostname.toLowerCase()
  const parts = url.pathname.split("/").filter(Boolean)

  if (host === "youtu.be" || host === "www.youtu.be") return parts[0] || null
  if (!YOUTUBE_HOSTS.includes(host)) return null
  if (parts[0] === "watch") return url.searchParams.get("v")
  if (PATH_PREFIXES.includes(parts[0])) return parts[1] || null
  return null
}

export function parseYouTubeId(input) {
  const value = String(input || "").trim()
  if (!value) return null
  if (ID_PATTERN.test(value)) return value

  // Embed code: use the iframe's src.
  const src = value.match(/src=["']([^"']+)["']/i)?.[1]
  const id = fromUrl(src || value)
  return id && ID_PATTERN.test(id) ? id : null
}
