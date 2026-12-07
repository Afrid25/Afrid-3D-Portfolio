import Image from "next/image"

import { Card } from "@/components/ui/Card"
import { PROJECT_STATUS, projects } from "@/lib/data/projects"

const STATUS_STYLES = {
  live: "border-accent/40 bg-accent/10 text-accent",
  "in-progress": "border-border bg-raised text-text",
  planned: "border-border bg-raised text-muted",
}

const POSTER_SIZES = "(max-width: 639px) 50vw, (max-width: 1023px) 45vw, 360px"

function ProjectPoster({ project, alt }) {
  return (
    <Image
      src={project.image}
      alt={alt}
      width={project.width}
      height={project.height}
      sizes={POSTER_SIZES}
      className="project-poster"
    />
  )
}

function StatusLabel({ status }) {
  if (!status) return null
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}>
      {PROJECT_STATUS[status]}
    </span>
  )
}

function ProjectDetails({ project }) {
  return (
    <>
      <p className="my-3 text-sm leading-relaxed text-muted">{project.description}</p>
      <ul className="mb-3 flex flex-wrap gap-1" aria-label="Technologies">
        {project.tags.map((tag) => (
          <li className="rounded-full border border-border px-2.5 py-0.5 text-xs text-text" key={tag.name}>{tag.name}</li>
        ))}
      </ul>
    </>
  )
}

export default function Projects() {
  return (
    <section id="projects" className="portfolio-wrap scroll-mt-20 py-16" aria-labelledby="projects-title">
      <h2 id="projects-title" className="text-4xl font-semibold tracking-tight">Featured projects</h2>

      <div className="mt-8 grid grid-cols-2 items-start gap-3 sm:auto-rows-fr sm:items-stretch sm:gap-5 lg:grid-cols-3">
        {projects.map((project) => (
          <Card key={project.name} className="project-card flex min-w-0 flex-col">
            <details className="project-disclosure">
              <summary aria-label={`${project.name} details`}>
                <ProjectPoster project={project} alt="" />
                <span className="project-name">{project.name}</span>
              </summary>
              <ProjectDetails project={project} />
            </details>

            <div className="hidden sm:block">
              <ProjectPoster project={project} alt={`${project.name} poster`} />
              <div className="flex items-center justify-between gap-2">
                <h3 className="project-name">{project.name}</h3>
                <StatusLabel status={project.status} />
              </div>
              <ProjectDetails project={project} />
            </div>

            <div className="project-actions">
              <a className="btn-primary" href={project.live_link} aria-label={`${project.name} live demo`}>Live demo</a>
              {project.source_code_link && (
                <a className="btn-secondary" href={project.source_code_link} aria-label={`${project.name} source on GitHub`}>Source code</a>
              )}
            </div>
          </Card>
        ))}
      </div>
    </section>
  )
}
