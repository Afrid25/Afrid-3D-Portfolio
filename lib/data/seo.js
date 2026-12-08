// Site-wide constants (not editable content). Titles, descriptions, names and
// photos come from settings in MongoDB (see buildMetadata / buildJsonLd).
export const SITE_URL = "https://md-afrid-foisal-opu.xyz"
// Vercel's production alias. next.config.mjs redirects it (308) to SITE_URL.
// Preview deployments and localhost have other hostnames and are not affected.
export const VERCEL_PRODUCTION_HOST = "md-afrid-foisal-opu.vercel.app"
export const SITE_NAME = "Afrid Portfolio"
export const CLARITY_ID = "wf9yqjbx8w"
// Matches --color-bg in src/app/globals.css (browser UI colour, manifest, Windows tile)
export const THEME_COLOR = "#0b1120"

// Country names in settings.location → ISO 3166 codes for structured data.
const COUNTRY_CODES = { bangladesh: "BD" }

const absolute = (path) => (path?.startsWith("http") ? path : `${SITE_URL}${path || ""}`)

// Share images come from the opengraph-image routes next to each page, and icons
// from src/app/favicon.ico, icon.png and apple-icon.png. Neither is set here,
// because metadata `images`/`icons` would override those files.
export function buildMetadata(settings) {
  const title = settings?.seo?.title || SITE_NAME
  const description = settings?.seo?.description || ""

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: SITE_NAME,
    authors: settings?.name ? [{ name: settings.name }] : [],
    alternates: { canonical: `${SITE_URL}/` },
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    manifest: "/site.webmanifest",
    appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "black-translucent" },
    other: { "msapplication-TileColor": THEME_COLOR, "msapplication-config": "/browserconfig.xml" },
    openGraph: { type: "website", locale: "en_US", url: "/", title, description, siteName: SITE_NAME },
    twitter: { card: "summary_large_image", title, description },
  }
}

// "Chattogram, Bangladesh" → PostalAddress
function toAddress(location) {
  const parts = String(location || "").split(",").map((part) => part.trim()).filter(Boolean)
  if (!parts.length) return undefined
  const country = parts.length > 1 ? parts.at(-1) : undefined
  return {
    "@type": "PostalAddress",
    addressLocality: parts[0],
    ...(country ? { addressCountry: COUNTRY_CODES[country.toLowerCase()] || country } : {}),
  }
}

// "International Islamic University Chittagong (IIUC)" → name + alternateName
function toAlumniOf(education) {
  if (!education) return undefined
  const match = education.match(/^(.*?)\s*\((.+)\)\s*$/)
  return {
    "@type": "CollegeOrUniversity",
    name: match ? match[1] : education,
    ...(match ? { alternateName: match[2] } : {}),
  }
}

// One schema.org VideoObject for a YouTube video. Google requires uploadDate, and we
// never invent one: a video without its real YouTube date returns null and is left out.
// thumbnailUrl: the thumbnail the site shows (custom, else the best YouTube size), hqdefault if unknown.
export function videoObject({ youtubeId, title, description, ratio, uploadDate, thumbnail }) {
  if (!youtubeId || !uploadDate) return null
  const watchUrl = ratio === "9:16" ? `https://www.youtube.com/shorts/${youtubeId}` : `https://www.youtube.com/watch?v=${youtubeId}`
  return {
    "@type": "VideoObject",
    "@id": `${SITE_URL}/#video-${youtubeId}`,
    name: title,
    description: description || title,
    thumbnailUrl: thumbnail ? absolute(thumbnail) : `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}`,
    url: watchUrl,
    uploadDate,
    creator: { "@id": `${SITE_URL}/#person` },
  }
}

function introVideo(settings, thumbnail) {
  if (!settings.introVideoYoutubeId) return null
  return videoObject({
    youtubeId: settings.introVideoYoutubeId,
    title: `Intro video: ${settings.name}`,
    description: settings.seo?.description || settings.heroText,
    uploadDate: settings.introVideoUploadDate,
    thumbnail,
  })
}

function person(settings, bookeeds) {
  const sameAs = Object.entries(settings.socials || {})
    .filter(([key, url]) => key !== "email" && key !== "whatsapp" && key !== "telegram" && url)
    .map(([, url]) => url)
  const alternateNames = (settings.alternateNames || []).filter(Boolean)

  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: settings.name,
    ...(alternateNames.length ? { alternateName: alternateNames } : {}),
    url: `${SITE_URL}/`,
    image: settings.seo?.ogImage ? absolute(settings.seo.ogImage) : undefined,
    jobTitle: settings.roleLine,
    description: settings.seo?.description,
    alumniOf: toAlumniOf(settings.education),
    address: toAddress(settings.location),
    sameAs,
    ...(bookeeds ? { founderOf: { "@id": `${SITE_URL}/#bookeeds` } } : {}),
  }
}

export function buildJsonLd(settings, projects = [], { introThumbnail } = {}) {
  if (!settings) return null
  const bookeeds = projects.find((project) => project.slug === "bookeeds")
  const intro = introVideo(settings, introThumbnail)

  const graph = [
    person(settings, bookeeds),
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": ["ProfilePage", "WebPage"],
      "@id": `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: settings.seo?.title,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
      ...(intro ? { video: { "@id": intro["@id"] } } : {}),
    },
  ]
  if (intro) graph.push(intro)
  if (bookeeds) {
    graph.push({ "@type": "Organization", "@id": `${SITE_URL}/#bookeeds`, name: bookeeds.title, url: bookeeds.liveUrl, description: bookeeds.summary })
  }
  return { "@context": "https://schema.org", "@graph": graph }
}

// /video: the page and one VideoObject per published video.
export function buildVideoPageJsonLd(settings, videos = []) {
  const items = videos.map(videoObject).filter(Boolean)
  if (!settings || !items.length) return null
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/video#webpage`,
        url: `${SITE_URL}/video`,
        name: `Video Editing | ${settings.name}`,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#person` },
        hasPart: items.map((item) => ({ "@id": item["@id"] })),
      },
      ...items,
    ],
  }
}

// JSON for a <script type="application/ld+json">. "<" is escaped so the
// content can never close the script tag early.
export function toJsonLdHtml(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}
