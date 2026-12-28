import { unstable_cache } from "next/cache"

import { SETTINGS_TAG } from "@/lib/content/collections"
import { getSettingsDoc, listItems } from "@/lib/content/repo"

// Cached reads for the public site and the chatbot. Each result is cached until
// an admin write revalidates its tag (lib/content/revalidate.js), so public
// pages stay pre-rendered and update within seconds of a save.

// Development reads the database every time: the local cache in .next survives restarts and
// never hears about a save made on the live site, so it would keep showing old content.
const isDevelopment = process.env.NODE_ENV === "development"

const cached = (fn, tag) =>
  isDevelopment ? fn : unstable_cache(fn, ["content", tag], { tags: [tag], revalidate: false })

export const getSettings = cached(async () => (await getSettingsDoc()) || null, SETTINGS_TAG)
export const getProjects = cached(() => listItems("projects", { publishedOnly: true }), "projects")
export const getSkills = cached(() => listItems("skills"), "skills")
export const getJourney = cached(() => listItems("journey"), "journey")
export const getCertificates = cached(() => listItems("certificates", { publishedOnly: true }), "certificates")
export const getVideos = cached(() => listItems("videos", { publishedOnly: true }), "videos")
export const getTestimonials = cached(() => listItems("testimonials", { publishedOnly: true }), "testimonials")

// Homepage list: featured projects, or every published project if none is featured.
export function pickHomepageProjects(projects) {
  const featured = projects.filter((project) => project.featured)
  return featured.length ? featured : projects
}

// Certificates grouped by the categories configured in settings (in that order).
export function groupCertificates(certificates, categories = []) {
  return categories
    .map((category) => ({ ...category, certificates: certificates.filter((item) => item.category === category.id) }))
    .filter((group) => group.certificates.length > 0)
}
