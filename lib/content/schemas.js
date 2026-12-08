import { z } from "zod"

import { fileSrcError, imageSrcError } from "./images.js"
import { parseYouTubeId } from "./youtube.js"

// Shared by the admin forms (inline errors) and every admin API write (server-side check).

const text = (max) => z.string().trim().max(max, `Keep it under ${max} characters.`)
const required = (max, label = "This field") => text(max).min(1, `${label} is required.`)
// Optional text: missing → ""
const opt = (max) => text(max).default("")
const stringList = (maxItems, maxLength) => z.array(text(maxLength).min(1)).max(maxItems)

const imageSrc = text(500).refine((value) => !imageSrcError(value), { error: (issue) => imageSrcError(issue.input) })
const fileSrc = text(500).refine((value) => !fileSrcError(value), { error: (issue) => fileSrcError(issue.input) })

const httpsUrl = text(500).refine((value) => !value || /^https:\/\/\S+$/.test(value), "Use a full https:// link.")
const optionalUrl = text(500).refine((value) => !value || /^(https:\/\/|mailto:)\S+$/.test(value), "Use a full https:// link.")
// Accepts a YouTube link, embed code or raw ID; stores only the 11-character ID ("" when empty).
const toYouTubeId = (value, ctx) => {
  if (!value) return ""
  const id = parseYouTubeId(value)
  if (!id) ctx.addIssue({ code: "custom", message: "Paste a YouTube link or ID." })
  return id || ""
}
const youtubeId = text(2000).transform(toYouTubeId).default("")
const requiredYoutubeId = text(2000).min(1, "Paste a YouTube link or ID.").transform(toYouTubeId)
const slug = required(80, "Slug").regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes only.")
const order = z.number().int().min(0).max(10000)
// Optional calendar date as "YYYY-MM-DD" ("" when empty): a real date, not in the future.
const isRealDate = (value) => {
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}
const optionalDate = text(10)
  .refine((value) => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && isRealDate(value)), "Use a real date (YYYY-MM-DD).")
  .refine((value) => !value || value <= new Date().toISOString().slice(0, 10), "The date can't be in the future.")
  .default("")

export const PROJECT_STATUSES = ["live", "in-progress", "planned"]
export const SKILL_TIERS = ["core", "familiar"]
export const CERTIFICATE_FILE_TYPES = ["pdf", "image", "summary"]
export const VIDEO_RATIOS = ["16:9", "9:16"]

export const settingsSchema = z.object({
  name: required(80, "Name"),
  alternateNames: stringList(8, 40),
  roleLine: required(120, "Role line"),
  heroText: required(400, "Hero text"),
  aboutText: required(2000, "About text"),
  location: opt(80),
  education: opt(120),
  availability: opt(200),
  profileImage: imageSrc,
  resumeUrl: fileSrc.default(""),
  introVideoYoutubeId: youtubeId,
  introVideoUploadDate: optionalDate,
  introVideoThumbnail: imageSrc.default(""),
  tickerItems: stringList(8, 120),
  socials: z.object({
    github: httpsUrl, linkedin: httpsUrl, x: httpsUrl, facebook: httpsUrl, instagram: httpsUrl,
    youtube: httpsUrl, whatsapp: httpsUrl, telegram: httpsUrl,
    email: text(120).refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Enter a valid email."),
  }),
  seo: z.object({ title: required(120, "SEO title"), description: required(300, "SEO description"), ogImage: imageSrc }),
  showVideoPage: z.boolean(),
  capabilities: z.array(z.object({ title: required(60, "Title"), text: required(300, "Text") })).max(6),
  highlights: z.array(z.object({ label: required(30, "Label"), value: required(60, "Value"), description: text(200) })).max(6),
  certificateCategories: z
    .array(z.object({ id: slug, title: required(80, "Title"), description: text(300) }))
    .max(12),
})

export const projectSchema = z.object({
  title: required(80, "Title"),
  slug,
  summary: required(400, "Summary"),
  problem: opt(600),
  outcome: opt(600),
  stack: stringList(15, 40).default([]),
  image: imageSrc,
  liveUrl: optionalUrl.default(""),
  repoUrl: optionalUrl.default(""),
  status: z.enum(PROJECT_STATUSES),
  featured: z.boolean(),
  order,
  published: z.boolean(),
})

export const skillSchema = z.object({
  name: required(40, "Name"),
  icon: imageSrc,
  tier: z.enum(SKILL_TIERS),
  category: opt(40),
  order,
})

export const journeySchema = z.object({
  title: required(80, "Title"),
  org: required(80, "Organisation"),
  period: opt(40),
  description: required(1000, "Description"),
  order,
})

export const certificateSchema = z
  .object({
    legacyId: opt(80),
    title: required(160, "Title"),
    shortTitle: opt(60),
    issuer: required(120, "Issuer"),
    issuerDetail: opt(160),
    date: opt(40),
    partners: opt(300),
    caption: opt(400),
    category: required(80, "Category"),
    categoryLabel: opt(60),
    badge: opt(40),
    verified: z.boolean().default(false),
    icon: opt(30),
    file: fileSrc.default(""),
    fileType: z.enum(CERTIFICATE_FILE_TYPES),
    venue: opt(160),
    duration: opt(60),
    grade: opt(30),
    registration: opt(60),
    location: opt(120),
    order,
    published: z.boolean(),
  })
  .refine((value) => value.fileType !== "image" || !imageSrcError(value.file), {
    path: ["file"],
    error: "Image certificates need a /public path or an ImgBB direct link.",
  })

export const testimonialSchema = z.object({
  name: required(80, "Name"),
  role: opt(120),
  quote: required(600, "Quote"),
  avatar: imageSrc,
  sourceUrl: optionalUrl.default(""),
  published: z.boolean(),
  order,
})

export const videoSchema = z.object({
  youtubeId: requiredYoutubeId,
  title: required(120, "Title"),
  description: opt(400),
  category: opt(40),
  ratio: z.enum(VIDEO_RATIOS).default("16:9"),
  uploadDate: optionalDate,
  thumbnail: imageSrc.default(""),
  order,
  published: z.boolean(),
})

// { "socials.github": "message" } for showing errors next to fields.
export function issuesToErrors(error) {
  const errors = {}
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form"
    if (!errors[key]) errors[key] = issue.message
  }
  return errors
}
