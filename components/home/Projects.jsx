import ProjectGrid from "@/components/home/ProjectGrid"

export default function Projects({ projects = [] }) {
  if (!projects.length) return null

  return (
    <section id="projects" className="portfolio-wrap scroll-mt-20 py-16" aria-labelledby="projects-title">
      <h2 id="projects-title" className="text-4xl font-semibold tracking-tight">Featured projects</h2>
      <ProjectGrid projects={projects} />
    </section>
  )
}
