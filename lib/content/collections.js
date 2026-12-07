import { certificateSchema, journeySchema, projectSchema, skillSchema, testimonialSchema, videoSchema } from "@/lib/content/schemas"

// Every editable list. `tag` is the cache tag revalidated after a write;
// `uniqueField` is the natural key the seed upserts on.
export const COLLECTIONS = {
  projects: { label: "Projects", singular: "project", schema: projectSchema, tag: "projects", uniqueField: "slug", hasPublished: true },
  skills: { label: "Skills", singular: "skill", schema: skillSchema, tag: "skills", uniqueField: "name", hasPublished: false },
  journey: { label: "Journey", singular: "journey item", schema: journeySchema, tag: "journey", uniqueField: "title", hasPublished: false },
  certificates: { label: "Certificates", singular: "certificate", schema: certificateSchema, tag: "certificates", uniqueField: "legacyId", hasPublished: true },
  videos: { label: "Videos", singular: "video", schema: videoSchema, tag: "videos", uniqueField: "youtubeId", hasPublished: true },
  testimonials: { label: "Testimonials", singular: "testimonial", schema: testimonialSchema, tag: "testimonials", uniqueField: "name", hasPublished: true },
}

export const SETTINGS_TAG = "settings"
export const SETTINGS_ID = "site"

export function getCollection(name) {
  return Object.hasOwn(COLLECTIONS, name) ? COLLECTIONS[name] : null
}
