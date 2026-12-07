// Site-wide constants (not editable content). Titles, descriptions and the
// share image come from settings in MongoDB (see buildMetadata / buildJsonLd).
export const SITE_URL = "https://md-afrid-foisal-opu.xyz"
export const CLARITY_ID = "wf9yqjbx8w"
// Matches --color-bg in src/app/globals.css (browser UI colour, manifest, Windows tile)
export const THEME_COLOR = "#0b1120"

const absolute = (path) => (path?.startsWith("http") ? path : `${SITE_URL}${path || ""}`)

export function buildMetadata(settings) {
  const title = settings?.seo?.title || "Afrid Portfolio"
  const description = settings?.seo?.description || ""
  const image = settings?.seo?.ogImage ? [{ url: settings.seo.ogImage, alt: `Portrait of ${settings.name}` }] : []

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: "Afrid Portfolio",
    authors: settings?.name ? [{ name: settings.name }] : [],
    alternates: { canonical: `${SITE_URL}/` },
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    icons: { icon: { url: "/logo.svg", type: "image/svg+xml" }, apple: "/logo.svg" },
    manifest: "/site.webmanifest",
    appleWebApp: { capable: true, title: "Afrid Portfolio", statusBarStyle: "black-translucent" },
    other: { "msapplication-TileColor": THEME_COLOR, "msapplication-config": "/browserconfig.xml" },
    openGraph: { type: "website", locale: "en_US", url: "/", title, description, siteName: "Afrid Portfolio", images: image },
    twitter: { card: "summary_large_image", title, description, images: image },
  }
}

export function buildJsonLd(settings, projects = []) {
  if (!settings) return null
  const sameAs = Object.entries(settings.socials || {})
    .filter(([key, url]) => key !== "email" && key !== "whatsapp" && key !== "telegram" && url)
    .map(([, url]) => url)
  const bookeeds = projects.find((project) => project.slug === "bookeeds")

  const graph = [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: settings.name,
      alternateName: settings.alternateNames?.[0],
      url: `${SITE_URL}/`,
      image: absolute(settings.seo?.ogImage),
      jobTitle: settings.roleLine,
      description: settings.seo?.description,
      sameAs,
      ...(bookeeds ? { founderOf: { "@id": `${SITE_URL}/#bookeeds` } } : {}),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: "Afrid Portfolio",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": ["ProfilePage", "WebPage"],
      "@id": `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: settings.seo?.title,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
    },
  ]
  if (bookeeds) {
    graph.push({ "@type": "Organization", "@id": `${SITE_URL}/#bookeeds`, name: bookeeds.title, url: bookeeds.liveUrl, description: bookeeds.summary })
  }
  return { "@context": "https://schema.org", "@graph": graph }
}
