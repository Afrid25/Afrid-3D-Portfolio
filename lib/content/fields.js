import { CERTIFICATE_FILE_TYPES, PROJECT_STATUSES, SKILL_TIERS, VIDEO_RATIOS } from "@/lib/content/schemas"

// Admin form + list definitions for each collection (client-safe, no server code).
// Field types: text, textarea, url, image, file, select, checkbox, list (one per line),
// group (nested object) and objectList (repeatable rows of sub-fields).

const STATUS_LABELS = { live: "Live", "in-progress": "In progress", planned: "Planned" }
const options = (values, labels = {}) => values.map((value) => ({ value, label: labels[value] || value }))

const RATIO_LABELS = { "16:9": "Video (16:9)", "9:16": "Short (9:16)" }
const THUMB_HELP = "Optional. A /public path or an ImgBB direct link (https://i.ibb.co/... or https://i.ibb.co.com/...). Leave empty to use YouTube's own thumbnail (the sharpest size it has)."
const IMAGE_HELP = "A /public path (e.g. /projects/app.webp) or an ImgBB direct link (https://i.ibb.co/... or https://i.ibb.co.com/...)."

export const COLLECTION_FORMS = {
  projects: {
    titleField: "title",
    columns: [
      { key: "status", label: "Status", format: (value) => STATUS_LABELS[value] || value },
      { key: "featured", label: "Featured", format: (value) => (value ? "Yes" : "No") },
    ],
    empty: { title: "", slug: "", summary: "", problem: "", outcome: "", stack: [], image: "", liveUrl: "", repoUrl: "", status: "live", featured: false, published: false },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true, slugFrom: "title", help: "Lowercase letters, numbers and dashes. Filled in from the title." },
      { name: "summary", label: "Summary", type: "textarea", required: true, rows: 3 },
      { name: "problem", label: "Problem", type: "textarea", rows: 3 },
      { name: "outcome", label: "Outcome", type: "textarea", rows: 3 },
      { name: "stack", label: "Stack", type: "list", help: "One technology per line." },
      { name: "image", label: "Poster image", type: "image", help: IMAGE_HELP },
      { name: "liveUrl", label: "Live URL", type: "url" },
      { name: "repoUrl", label: "Repository URL", type: "url" },
      { name: "status", label: "Status", type: "select", options: options(PROJECT_STATUSES, STATUS_LABELS) },
      { name: "featured", label: "Featured on the homepage", type: "checkbox" },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },
  skills: {
    titleField: "name",
    columns: [
      { key: "tier", label: "Tier" },
      { key: "category", label: "Category" },
    ],
    empty: { name: "", icon: "", tier: "core", category: "" },
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "icon", label: "Icon", type: "image", help: IMAGE_HELP },
      { name: "tier", label: "Tier", type: "select", options: options(SKILL_TIERS, { core: "Core stack", familiar: "Familiar" }) },
      { name: "category", label: "Category", type: "text", help: "Used by the chatbot, e.g. Frontend, Backend & Data." },
    ],
  },
  journey: {
    titleField: "title",
    columns: [
      { key: "org", label: "Organisation" },
      { key: "period", label: "Period" },
    ],
    empty: { title: "", org: "", period: "", description: "" },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "org", label: "Organisation", type: "text", required: true },
      { name: "period", label: "Period", type: "text", help: "e.g. 2025 - Present" },
      { name: "description", label: "Description", type: "textarea", required: true, rows: 5, help: "Each line becomes a bullet point." },
    ],
  },
  certificates: {
    titleField: "title",
    columns: [
      { key: "issuer", label: "Issuer" },
      { key: "categoryLabel", label: "Category" },
    ],
    empty: {
      legacyId: "", title: "", shortTitle: "", issuer: "", issuerDetail: "", date: "", partners: "", caption: "",
      category: "", categoryLabel: "", badge: "", verified: false, icon: "award", file: "", fileType: "pdf",
      venue: "", duration: "", grade: "", registration: "", location: "", published: false,
    },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "shortTitle", label: "Short title", type: "text", help: "Shown on small screens." },
      { name: "issuer", label: "Issuer", type: "text", required: true },
      { name: "issuerDetail", label: "Issuer detail", type: "text" },
      { name: "category", label: "Category", type: "select", optionsFrom: "certificateCategories", required: true },
      { name: "categoryLabel", label: "Category label", type: "text", help: "Short label on the card, e.g. AI & Tech." },
      { name: "badge", label: "Badge", type: "text" },
      { name: "caption", label: "Caption", type: "textarea", rows: 3 },
      { name: "date", label: "Date", type: "text" },
      { name: "fileType", label: "File type", type: "select", options: options(CERTIFICATE_FILE_TYPES, { pdf: "PDF", image: "Image", summary: "Summary card (no file)" }) },
      { name: "file", label: "File", type: "file", help: "A /public path or an https link. Image certificates: /public path or ImgBB direct link.", previewAsImageWhen: { field: "fileType", value: "image" } },
      { name: "icon", label: "Icon", type: "select", options: options(["award", "brain", "code", "desktop", "medal", "microphone", "music", "shield"]) },
      { name: "grade", label: "Grade", type: "text" },
      { name: "duration", label: "Duration", type: "text" },
      { name: "venue", label: "Venue", type: "text" },
      { name: "location", label: "Location", type: "text" },
      { name: "registration", label: "Registration", type: "text" },
      { name: "partners", label: "Partners", type: "textarea", rows: 2 },
      { name: "verified", label: "Verified", type: "checkbox" },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },
  videos: {
    titleField: "title",
    columns: [
      { key: "ratio", label: "Format", format: (value) => RATIO_LABELS[value] || value },
      { key: "category", label: "Category" },
    ],
    empty: { youtubeId: "", title: "", description: "", category: "", ratio: "16:9", thumbnail: "", published: false },
    fields: [
      { name: "youtubeId", label: "YouTube link", type: "youtube", required: true, help: "Paste a YouTube link, Shorts link, embed code or ID. The title fills in automatically." },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Short description", type: "textarea", rows: 3 },
      { name: "category", label: "Category", type: "text", help: "Optional, e.g. Reels, Intros, Client work. Used as a filter on the page." },
      { name: "ratio", label: "Format", type: "select", options: options(VIDEO_RATIOS, RATIO_LABELS) },
      { name: "thumbnail", label: "Custom thumbnail", type: "image", help: `${THUMB_HELP} Shorts are cropped to 9:16, so keep the subject centred.` },
      { name: "uploadDate", label: "YouTube upload date", type: "date", help: "Optional. The date the video was published on YouTube. Needed for Google video results; the video is left out of structured data without it." },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },
  testimonials: {
    titleField: "name",
    columns: [{ key: "role", label: "Role" }],
    empty: { name: "", role: "", quote: "", avatar: "", sourceUrl: "", published: false },
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "role", label: "Role", type: "text" },
      { name: "quote", label: "Quote", type: "textarea", required: true, rows: 4, help: "Real quotes only, from someone you worked with." },
      { name: "avatar", label: "Avatar", type: "image", help: IMAGE_HELP },
      { name: "sourceUrl", label: "Source link", type: "url", help: "Where the quote can be verified, e.g. a LinkedIn recommendation." },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },
}

export const SETTINGS_FORM = {
  sections: [
    {
      title: "Profile",
      fields: [
        { name: "name", label: "Full name", type: "text", required: true },
        { name: "alternateNames", label: "Other names", type: "list", help: "One per line. The first is used in “Hi, I’m …”." },
        { name: "roleLine", label: "Role line", type: "text", required: true },
        { name: "heroText", label: "Hero text", type: "textarea", required: true, rows: 3 },
        { name: "aboutText", label: "About text", type: "textarea", required: true, rows: 6, help: "A blank line starts a new paragraph." },
        { name: "location", label: "Location", type: "text" },
        { name: "education", label: "Education", type: "text" },
        { name: "availability", label: "Availability", type: "text" },
        { name: "profileImage", label: "Profile image", type: "image", help: IMAGE_HELP },
        { name: "resumeUrl", label: "Resume (PDF)", type: "file", help: "A /public path (e.g. /resume/MD-Afrid-Foisal-Opu-Resume.pdf) or an https link." },
        { name: "introVideoYoutubeId", label: "Intro video", type: "text", normalize: "youtubeId", help: "Paste a YouTube link or ID. Leave empty to hide." },
        { name: "introVideoThumbnail", label: "Intro video custom thumbnail", type: "image", help: THUMB_HELP },
        { name: "introVideoUploadDate", label: "Intro video upload date", type: "date", help: "Optional. The date it was published on YouTube. Without it the intro is left out of structured data." },
        { name: "tickerItems", label: "“Up next” ticker", type: "list", help: "One item per line. Leave empty to hide the ticker." },
        { name: "showVideoPage", label: "Show the Video Editing page", type: "checkbox" },
      ],
    },
    {
      title: "Homepage cards",
      fields: [
        { name: "capabilities", label: "Capability cards", type: "objectList", itemLabel: "Card", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea", rows: 2 }] },
        { name: "highlights", label: "About highlights", type: "objectList", itemLabel: "Highlight", fields: [{ name: "label", label: "Label", type: "text" }, { name: "value", label: "Value", type: "text" }, { name: "description", label: "Description", type: "textarea", rows: 2 }] },
        { name: "certificateCategories", label: "Certificate categories", type: "objectList", itemLabel: "Category", help: "Certificates are grouped in this order. The id links certificates to a category.", fields: [{ name: "id", label: "Id", type: "text" }, { name: "title", label: "Title", type: "text" }, { name: "description", label: "Description", type: "textarea", rows: 2 }] },
      ],
    },
    {
      title: "Social links",
      fields: [
        {
          name: "socials",
          type: "group",
          fields: ["github", "linkedin", "x", "facebook", "instagram", "youtube", "whatsapp", "telegram"].map((name) => ({
            name,
            label: { github: "GitHub", linkedin: "LinkedIn", x: "X", youtube: "YouTube", whatsapp: "WhatsApp" }[name] || name.charAt(0).toUpperCase() + name.slice(1),
            type: "url",
          })).concat({ name: "email", label: "Email", type: "text" }),
        },
      ],
    },
    {
      title: "SEO",
      fields: [
        {
          name: "seo",
          type: "group",
          fields: [
            { name: "title", label: "Page title", type: "text", required: true },
            { name: "description", label: "Meta description", type: "textarea", rows: 3, required: true },
            { name: "ogImage", label: "Photo for share cards and Google", type: "image", help: "JPG or PNG portrait (not WebP). Used on the generated 1200×630 share cards and in structured data." },
          ],
        },
      ],
    },
  ],
}

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}
