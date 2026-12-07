export const SITE_URL = "https://md-afrid-foisal-opu.xyz"
export const SITE_TITLE = "MD Afrid Foisal Opu | Full-Stack Developer"
export const SITE_DESCRIPTION =
  "MD AFRID FOISAL OPU's portfolio: a CSE student and full stack software development learner, founder of Bookeeds."
export const SHARE_DESCRIPTION =
  "Explore the portfolio of MD AFRID FOISAL OPU, CSE student, full stack software development learner, and Bookeeds founder."
export const SHARE_IMAGE = {
  url: "/seo/afrid-profile.png",
  width: 853,
  height: 1280,
  alt: "Portrait of MD AFRID FOISAL OPU",
  type: "image/png",
}
export const CLARITY_ID = "wf9yqjbx8w"
// Matches --color-bg in src/app/globals.css (browser UI colour, manifest, Windows tile)
export const THEME_COLOR = "#070B14"

export const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "MD AFRID FOISAL OPU",
      alternateName: "Afrid",
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/seo/afrid-profile.png`,
      description: "Computer Science and Engineering student and full stack software development learner.",
      sameAs: [
        "https://github.com/Afrid25",
        "https://www.facebook.com/share/19xqfVC73z/",
        "https://www.youtube.com/@LifeCodeWithAfrid",
      ],
      founderOf: { "@id": `${SITE_URL}/#bookeeds` },
      knowsAbout: ["Web Development", "Artificial Intelligence", "Cyber Security", "Startup Building", "Open Source"],
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#bookeeds`,
      name: "Bookeeds",
      url: "https://bookofdeeds.great-site.net/",
      description: "A student-focused platform designed to reduce social media misuse and improve student productivity.",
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
      name: SITE_TITLE,
      description: "Personal portfolio of MD AFRID FOISAL OPU.",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${SITE_URL}/#breadcrumb`,
      itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` }],
    },
  ],
}
