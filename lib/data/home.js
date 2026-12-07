import { BOOKEEDS_DESCRIPTION } from "@/lib/data/site";

export const capabilities = [
  ["Frontend development", "Responsive React and Next.js interfaces for browsing products and discovering events."],
  ["Backend development", "Express APIs and MongoDB for creating events, managing registrations and tracking participation."],
  ["Bookeeds", BOOKEEDS_DESCRIPTION],
];

// "core": used in real projects. "familiar": worked with, not a daily tool.
export const SKILL_TIERS = [
  { id: "core", title: "Core stack" },
  { id: "familiar", title: "Familiar" },
];

export const technologies = [
  { name: "HTML 5", icon: "/tech/html.png", tier: "core" },
  { name: "CSS 3", icon: "/tech/css.png", tier: "core" },
  { name: "JavaScript", icon: "/tech/javascript.png", tier: "core" },
  { name: "TypeScript", icon: "/tech/typescript.png", tier: "core" },
  { name: "React JS", icon: "/tech/reactjs.png", tier: "core" },
  { name: "Tailwind CSS", icon: "/tech/tailwind.png", tier: "core" },
  { name: "Node JS", icon: "/tech/nodejs.png", tier: "core" },
  { name: "MongoDB", icon: "/tech/mongodb.png", tier: "core" },
  { name: "Three JS", icon: "/tech/threejs.svg", tier: "core" },
  { name: "Git", icon: "/tech/git.png", tier: "core" },
  { name: "Figma", icon: "/tech/figma.png", tier: "familiar" },
];

export const experiences = [
  {
    title: "Founder & Developer",
    company_name: "Bookeeds",
    icon: "/journey/startup.png",
    date: "2025 - Present",
    points: [
      "Building a student platform with AI mentorship, a professional feed and university-connected progress tracking.",
      "Designing core flows in Figma before translating them into responsive React interfaces.",
      "Using product thinking to keep the experience purposeful and easy to navigate.",
    ],
  },
  {
    title: "Frontend & UI Development",
    company_name: "Independent Projects",
    icon: "/journey/frontend.png",
    date: "2025 - Present",
    points: [
      "Creating responsive portfolio and project interfaces with React, Tailwind, HTML, CSS, and JavaScript.",
      "Improving spacing, readability, and component structure for cleaner user experiences.",
      "Practicing reusable UI patterns with a strong focus on mobile responsiveness.",
    ],
  },
  {
    title: "AI & Automation Experiments",
    company_name: "Personal Research",
    icon: "/journey/ai.png",
    date: "2025 - Present",
    points: [
      "Exploring voice-driven and AI-assisted workflows through personal automation projects.",
      "Testing how natural interaction can improve task flow and reduce friction.",
      "Turning experiments into working prototypes with practical user-facing outcomes.",
    ],
  },
  {
    title: "Cyber Security Exploration",
    company_name: "Independent Study",
    icon: "/journey/security.png",
    date: "2025 - Present",
    points: [
      "Studying networking, Linux workflows, and common security concepts alongside development.",
      "Learning how secure thinking improves product decisions from the start.",
      "Building technical depth that supports more reliable and resilient software.",
    ],
  },
];

