import { adminHandler, json } from "@/lib/content/api"
import { parseYouTubeId } from "@/lib/content/youtube"

const OEMBED_TIMEOUT_MS = 5000

// GET /api/admin/oembed?url=<YouTube link, embed code or ID>
// Returns { id, title, author, isShort } so the admin form can fill in the title.
// Only YouTube's own oEmbed endpoint is called, with an ID we parsed ourselves.
export const GET = adminHandler(async ({ request }) => {
  const input = new URL(request.url).searchParams.get("url") || ""
  const id = parseYouTubeId(input)
  if (!id) return json({ error: "Paste a YouTube link or ID." }, 400)

  const watchUrl = `https://www.youtube.com/watch?v=${id}`
  const response = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl)}`, {
    signal: AbortSignal.timeout(OEMBED_TIMEOUT_MS),
    cache: "no-store",
  }).catch(() => null)

  if (!response?.ok) {
    const status = response?.status
    const error = status === 401 || status === 403 ? "This video is private or can’t be embedded." : status === 404 ? "Video not found." : "Couldn’t reach YouTube. Enter the title yourself."
    return json({ id, error }, 200)
  }

  const data = await response.json().catch(() => ({}))
  return json({
    id,
    title: String(data.title || "").slice(0, 120),
    author: String(data.author_name || ""),
    isShort: /\/shorts\//i.test(input),
  })
})
