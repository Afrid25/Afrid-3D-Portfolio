import Image from "next/image"

import { Card } from "@/components/ui/Card"
import { PROJECT_STATUS, projects } from "@/lib/data/projects"

const STATUS_STYLES = {
  live: "border-accent/40 bg-accent/10 text-accent",
  "in-progress": "border-border bg-raised text-text",
  planned: "border-border bg-raised text-muted",
}

const POSTER_SIZES = "(max-width: 639px) 92vw, (max-width: 1023px) 45vw, 360px"

function StatusLabel({ status }) {
  if (!status) return null
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}>
      {PROJECT_STATUS[status]}
    </span>
  )
}

function ProjectCard({ project }) {
  return (
    <Card className="project-card flex min-w-0 flex-col p-4 sm:p-6">
      <Image
        src={project.image}
        alt={`${project.name} poster`}
        width={project.width}
        height={project.height}
        sizes={POSTER_SIZES}
        className="project-poster"
      />
      <div className="flex items-center justify-between gap-2">
        <h3 className="project-name">{project.name}</h3>
        <StatusLabel status={project.status} />
      </div>
      <p className="mb-3 text-sm leading-relaxed text-muted">{project.description}</p>
      <ul className="mb-4 flex flex-wrap gap-1.5" aria-label="Technologies">
        {project.tags.map((tag) => (
          <li className="rounded-full border border-border px-2.5 py-0.5 text-xs text-text" key={tag.name}>
            {tag.name}
          </li>
        ))}
      </ul>

      <div className="project-actions">
        <a className="btn-primary" href={project.live_link} aria-label={`${project.name} live demo`}>
          Live demo
        </a>
        {project.source_code_link && (
          <a className="btn-secondary" href={project.source_code_link} aria-label={`${project.name} source on GitHub`}>
            Source code
          </a>
        )}
      </div>
    </Card>
  )
}

export default function Projects() {
  return (
    <section id="projects" className="portfolio-wrap scroll-mt-20 py-16" aria-labelledby="projects-title">
      <h2 id="projects-title" className="text-4xl font-semibold tracking-tight">
        Featured projects
      </h2>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.name} project={project} />
        ))}
      </div>
    </section>
  )
}
