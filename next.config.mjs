import { REMOTE_IMAGE_HOSTS } from "./lib/content/images.js"
import { SITE_URL, VERCEL_PRODUCTION_HOST } from "./lib/data/seo.js"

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
    ]
  },
}

export default nextConfig
