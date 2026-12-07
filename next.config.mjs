import { REMOTE_IMAGE_HOSTS } from "./lib/content/images.js"

/** @type {import("next").NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Same list the admin forms and zod schemas accept: ImgBB direct links and YouTube thumbnails.
    remotePatterns: REMOTE_IMAGE_HOSTS.map((hostname) => ({ protocol: "https", hostname })),
  },
}

export default nextConfig
