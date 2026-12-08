// Same order as the sections on the home page.
export const navLinks = [
  { id: "top", title: "Home" },
  { id: "projects", title: "Projects" },
  { id: "journey", title: "Journey" },
  { id: "skills", title: "Skills" },
  { id: "about", title: "About" },
  { id: "certificates", title: "Certificates" },
  { id: "contact", title: "Contact" },
]

// Mobile bottom tab bar (< 768px).
export const mobileTabs = [
  { id: "top", title: "Home", icon: "home" },
  { id: "projects", title: "Projects", icon: "projects" },
  { id: "skills", title: "Skills", icon: "skills" },
  { id: "contact", title: "Contact", icon: "contact" },
]

// Added to the tab bar only when the video page is on and has at least one published video.
export const videoTab = { id: "video", title: "Video", icon: "video", href: "/video" }
