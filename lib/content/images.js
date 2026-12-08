// Image sources the site can render with next/image. Shared by the zod schemas,
// the admin forms (inline hints) and next.config.mjs (remotePatterns).
export const REMOTE_IMAGE_HOSTS = ["i.ibb.co", "i.ytimg.com"]

const IMGBB_PAGE_HOSTS = ["ibb.co", "www.ibb.co", "imgbb.com", "www.imgbb.com"]

// A file served from /public: starts with one "/", no "..", no protocol tricks.
export function isPublicPath(value) {
  return /^\/(?!\/)[\w\-./%@]+$/.test(value) && !value.includes("..")
}

function parseHttps(value) {
  try {
    const url = new URL(value)
    return url.protocol === "https:" ? url : null
  } catch {
    return null
  }
}

// "" when the value is usable as an image src, otherwise a message for the form.
export function imageSrcError(value) {
  const src = String(value || "").trim()
  if (!src) return ""
  if (isPublicPath(src)) return ""
  const url = parseHttps(src)
  if (!url) return "Use a /public path (e.g. /projects/app.webp) or an https link."
  if (IMGBB_PAGE_HOSTS.includes(url.hostname)) return "Use the Direct link from ImgBB (it starts with https://i.ibb.co/)."
  if (!REMOTE_IMAGE_HOSTS.includes(url.hostname)) return `Images must be a /public path or an ImgBB direct link (i.ibb.co).`
  return ""
}

// Files (PDF resume, certificate files): a /public path or any https link.
export function fileSrcError(value) {
  const src = String(value || "").trim()
  if (!src || isPublicPath(src) || parseHttps(src)) return ""
  return "Use a /public path (e.g. /resume/resume.pdf) or an https link."
}
