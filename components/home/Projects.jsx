import Image from "next/image"

import { Card } from "@/components/ui/Card"

const STATUS_LABELS = { live: "Live", "in-progress": "In progress", planned: "Planned" }
const STATUS_STYLES = {
  live: "border-accent/40 bg-accent/10 text-accent",
  "in-progress": "border-border bg-raised text-text",
  planned: "border-border bg-raised text-muted",
}
const POSTER_SIZES = "(max-width: 639px) 92vw, (max-width: 1023px) 45vw, 360px"

function StatusLabel({ status }) {
  if (!STATUS_LABELS[status]) return null
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}

function ProjectCard({ project }) {
  const hasStory = project.problem || project.outcome

  return (
    <Card className="project-card flex min-w-0 flex-col p-4 sm:p-6">
      {project.image ? (
        <div className="project-poster relative overflow-hidden">
          <Image src={project.image} alt={`${project.title} poster`} fill sizes={POSTER_SIZES} className="object-contain" />
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-2">
        <h3 className="project-name">{project.title}</h3>
        <StatusLabel status={project.status} />
      </div>
      <p className="mb-3 text-sm leading-relaxed text-muted">{project.summary}</p>
      {hasStory ? (
        <details className="mb-3 text-sm">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-accent">Problem and outcome</summary>
          {project.problem ? <p className="mt-1 leading-relaxed text-muted"><span className="font-semibold text-text">Problem: </span>{project.problem}</p> : null}
          {project.outcome ? <p className="mt-2 leading-relaxed text-muted"><span className="font-semibold text-text">Outcome: </span>{project.outcome}</p> : null}
        </details>
      ) : null}
      {project.stack?.length ? (
        <ul className="mb-4 flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.stack.map((name) => (
            <li className="rounded-full border border-border px-2.5 py-0.5 text-xs text-text" key={name}>{name}</li>
          ))}
        </ul>
      ) : null}

      <div className="project-actions">
        {project.liveUrl ? (
          <a className="btn-primary" href={project.liveUrl} aria-label={`${project.title} live demo`}>Live demo</a>
        ) : null}
        {project.repoUrl ? (
          <a className="btn-secondary" href={project.repoUrl} aria-label={`${project.title} source on GitHub`}>Source code</a>
        ) : null}
      </div>
    </Card>
  )
}

export default function Projects({ projects = [] }) {
  if (!projects.length) return null

  return (
    <section id="projects" className="portfolio-wrap scroll-mt-20 py-16" aria-labelledby="projects-title">
      <h2 id="projects-title" className="text-4xl font-semibold tracking-tight">Featured projects</h2>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  )
}
