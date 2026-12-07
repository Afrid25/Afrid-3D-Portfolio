import achievements from "@/lib/knowledge/achievements.json"
import assistantConfig from "@/lib/knowledge/assistant.json"
import education from "@/lib/knowledge/education.json"
import experience from "@/lib/knowledge/experience.json"
import faq from "@/lib/knowledge/faq.json"
import latestUpdates from "@/lib/knowledge/latestUpdates.json"
import { getCertificates, getProjects, getSettings, getSkills } from "@/lib/content/queries"
import { SITE_URL } from "@/lib/data/seo"

// The chatbot's knowledge base. Profile, projects, skills and certificates come
// from MongoDB (the same cached data as the site), so admin edits reach the chatbot.
// Everything else (FAQ, education, experience, achievements, updates) is static JSON.

const STATUS_LABELS = { live: "Live", "in-progress": "In progress", planned: "Planned" }

// "https://wa.me/8801849667752" → "+8801849667752"
function phoneFrom(url = "") {
  const digits = url.match(/(\d{8,15})/)
  return digits ? `+${digits[1]}` : ""
}

function toProfile(settings) {
  if (!settings) return {}
  const socials = settings.socials || {}
  const phone = phoneFrom(socials.whatsapp)
  const notes = assistantConfig.contactNotes
  const contactMethods = [
    socials.whatsapp && { label: "WhatsApp", value: phone, url: socials.whatsapp, note: notes.whatsapp },
    socials.telegram && { label: "Telegram", value: phone, url: socials.telegram, note: notes.telegram },
    socials.email && { label: "Email", value: socials.email, url: `mailto:${socials.email}`, note: notes.email },
  ].filter(Boolean)

  return {
    name: settings.name,
    shortName: settings.alternateNames?.[0] || settings.name,
    role: settings.roleLine,
    location: settings.location,
    email: socials.email,
    phone,
    availability: settings.availability,
    summary: settings.heroText,
    about: settings.aboutText,
    education: settings.education,
    contactMethods,
    highlights: (settings.highlights || []).map((item) => `${item.label}: ${item.value}. ${item.description}`.trim()),
    resume: { label: "Download Resume", url: settings.resumeUrl },
    links: {
      portfolio: SITE_URL,
      github: socials.github,
      linkedin: socials.linkedin,
      facebook: socials.facebook,
      instagram: socials.instagram,
      twitter: socials.x,
      youtube: socials.youtube,
      whatsapp: socials.whatsapp,
      telegram: socials.telegram,
    },
    assistant: assistantConfig.assistant,
  }
}

function toProjects(projects) {
  return {
    items: projects.map((project) => ({
      id: project.slug,
      name: project.title,
      status: STATUS_LABELS[project.status] || project.status,
      featured: project.featured,
      problem: project.problem,
      solution: project.outcome,
      summary: project.summary,
      technologies: project.stack,
      tags: project.stack.map((name) => name.toLowerCase()),
      links: { github: project.repoUrl, live: project.liveUrl },
      sectionId: "projects",
    })),
  }
}

// Grouped by category; the "familiar" tier is its own group.
function toSkills(skills) {
  const groups = new Map()
  for (const skill of skills) {
    const name = skill.tier === "familiar" ? "Familiar" : skill.category || "Other"
    groups.set(name, [...(groups.get(name) || []), skill.name])
  }
  return { groups: [...groups].map(([name, list]) => ({ name, skills: list })) }
}

function toCertificates(certificates) {
  return {
    items: certificates.map((item) => ({
      id: item.legacyId || item.id,
      name: item.title,
      issuer: item.issuer,
      issuerDetail: item.issuerDetail,
      date: item.date,
      achievement: item.caption,
      category: item.categoryLabel,
      grade: item.grade,
      file: item.file,
      verification: item.verified ? "Verified certificate file is available in the portfolio." : undefined,
    })),
  }
}

export async function buildKnowledge() {
  const [settings, projects, skills, certificates] = await Promise.all([getSettings(), getProjects(), getSkills(), getCertificates()])
  return {
    profile: toProfile(settings),
    projects: toProjects(projects),
    skills: toSkills(skills),
    certificates: toCertificates(certificates),
    experience,
    education,
    achievements,
    faq,
    latestUpdates,
  }
}
