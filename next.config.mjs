import { REMOTE_IMAGE_HOSTS } from "./lib/content/images.js"
import { SITE_URL, VERCEL_PRODUCTION_HOST } from "./lib/data/seo.js"

const RESUME_PATH = "/resume/MD-Afrid-Foisal-Opu-Resume.pdf"

/** @type {import("next").NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Same list the admin forms and zod schemas accept: ImgBB direct links and YouTube thumbnails.
    remotePatterns: REMOTE_IMAGE_HOSTS.map((hostname) => ({ protocol: "https", hostname })),
  },

  // The production vercel.app alias → the real domain (308, path kept). Matches that
  // exact host only, so preview URLs (*-git-*.vercel.app, hash URLs) and localhost still work.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: VERCEL_PRODUCTION_HOST }],
        destination: `${SITE_URL}/:path*`,
        permanent: true,
      },
      // Old resume URLs (shared links, search results) → the current PDF. Temporary,
      // so a future resume file name can take over without browsers caching this.
      { source: "/cv/:file*", destination: RESUME_PATH, permanent: false },
      { source: "/resume", destination: RESUME_PATH, permanent: false },
    ]
  },
}

export default nextConfig
