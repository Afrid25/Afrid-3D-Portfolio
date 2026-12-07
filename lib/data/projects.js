import { BOOKEEDS_DESCRIPTION } from "@/lib/data/site"

export const PROJECT_STATUS = {
  live: "Live",
  "in-progress": "In progress",
  planned: "Planned",
}

// Same order as the Projects section and the chatbot knowledge base.
export const projects = [
  {
    name: "Rentora",
    status: "live",
    image: "/projects/rentora.webp",
    width: 800,
    height: 875,
    description: "An equipment rental platform connecting renters with verified owners. Book excavators, cameras, trucks and more by the day, week or month with secure payments.",
    tags: ["Next.js", "React", "Tailwind CSS", "Node.js", "Express", "MongoDB", "Better Auth", "Stripe"],
    source_code_link: "https://github.com/Afrid25/rentora-client",
    live_link: "https://rentora-client-one.vercel.app/"
  },
  {
    name: "Bazar Dor",
    status: "live",
    image: "/projects/bazar-dor.webp",
    width: 800,
    height: 1000,
    description: "Compare daily prices of essential goods in Bangladesh. Browse categories, sort prices and sign in to see market-by-market comparisons.",
    tags: ["Next.js", "React", "MongoDB", "Better Auth"],
    source_code_link: "https://github.com/Afrid25/Bazar-Dor",
    live_link: "https://bazar-dor-goem.vercel.app/"
  },
  {
    name: "Bookeeds",
    status: "in-progress",
    description: BOOKEEDS_DESCRIPTION,
    tags: ["PHP", "JavaScript", "HTML", "CSS"],
    image: "/projects/bookeeds.webp",
    width: 800,
    height: 1000,
    source_code_link: "https://github.com/Afrid25/BOOK-OF-DEEDS-update-",
    live_link: "https://bookofdeeds.great-site.net/"
  },
  {
    name: "ImpactHub",
    status: "live",
    source_code_link: "https://github.com/Afrid25/impacthub-client-",
    image: "/projects/impacthub.webp",
    width: 800,
    height: 1067,
    description: "Discover local volunteer events, join an initiative, or organize a community event of your own.",
    tags: ["Next.js", "TypeScript", "React"],
    live_link: "https://impacthub-frontend-gold.vercel.app/"
  }
].map(project => ({ ...project, tags: project.tags.map(name => ({ name })) }));
