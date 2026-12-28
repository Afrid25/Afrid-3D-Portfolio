// Same order as the sections on the home page. `isDirect` links sit in the desktop header itself, the rest in Menu.
export const navLinks = [
  { id: "top", title: "Home" },
  { id: "projects", title: "Projects", isDirect: true },
  { id: "journey", title: "Journey" },
  { id: "skills", title: "Skills" },
  { id: "about", title: "About" },
  { id: "certificates", title: "Certificates" },
  { id: "contact", title: "Contact", isDirect: true },
]

// Every section the scroll-spy follows. "edits" (Selected edits) has no link of its own: the video page link stands for it.
export const EDITS_SECTION_ID = "edits"
export const trackedSectionIds = [...navLinks.map(({ id }) => id), EDITS_SECTION_ID]

// Mobile bottom tab bar (< 768px): the only navigation on phones (the header has just the
// logo and Resume). Five tabs at most. The fourth slot is Video while the video page is live
// (showVideoPage on and at least one published video), otherwise Skills. Sections without a
// tab (Journey, About, and Skills while Video is shown) are reached by scrolling.
const homeTab = { id: "top", title: "Home", icon: "home" }
const projectsTab = { id: "projects", title: "Projects", icon: "projects" }
const certificatesTab = { id: "certificates", title: "Certificates", icon: "certificates" }
const skillsTab = { id: "skills", title: "Skills", icon: "skills" }
const contactTab = { id: "contact", title: "Contact", icon: "contact" }
export const videoTab = { id: "video", title: "Video", icon: "video", href: "/video" }

export function getMobileTabs(showVideoTab) {
  return [homeTab, projectsTab, certificatesTab, showVideoTab ? videoTab : skillsTab, contactTab]
}
