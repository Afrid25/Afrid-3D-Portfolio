import ProjectGrid from "@/components/home/ProjectGrid"

export default function Projects({ projects = [] }) {
  if (!projects.length) return null

  return (
    <section id="projects" className="section-space portfolio-wrap scroll-mt-20" aria-labelledby="projects-title">
      <h2 id="projects-title">Featured projects</h2>
      <ProjectGrid projects={projects} />
    </section>
  )
}
