import { getProjects, getSettings, getVideos } from "@/lib/content/queries"
import { SITE_URL } from "@/lib/data/seo"

// Newest updatedAt of a list, or undefined when none is known.
function latest(items) {
  const times = items.map((item) => Date.parse(item.updatedAt)).filter(Number.isFinite)
  return times.length ? new Date(Math.max(...times)) : undefined
}

const absolute = (path) => (path.startsWith("http") ? path : `${SITE_URL}${path}`)

// / always; /video only while it is live (switched on and at least one published video).
export default async function sitemap() {
  const [settings, projects, videos] = await Promise.all([getSettings(), getProjects(), getVideos()])
  const photo = settings?.seo?.ogImage

  const entries = [
    {
      url: `${SITE_URL}/`,
      lastModified: latest(projects),
      changeFrequency: "monthly",
      priority: 1,
      ...(photo ? { images: [absolute(photo)] } : {}),
    },
  ]
  if (settings?.showVideoPage && videos.length) {
    entries.push({ url: `${SITE_URL}/video`, lastModified: latest(videos), changeFrequency: "monthly", priority: 0.8 })
  }
  return entries
}
