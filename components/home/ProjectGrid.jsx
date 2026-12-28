"use client"

import Image from "next/image"
import { useState } from "react"
import { FaArrowUpRightFromSquare, FaGithub } from "react-icons/fa6"

import { Card } from "@/components/ui/Card"
import Modal from "@/components/ui/Modal"

const STATUS_LABELS = { live: "Live", "in-progress": "In progress", planned: "Planned" }
const STATUS_STYLES = {
  live: "border-accent/40 bg-accent/10 text-accent",
  "in-progress": "border-border bg-raised text-text",
  planned: "border-border bg-raised text-muted",
}
// Two columns below 768px (~46vw each), two from 768px, three from 1024px.
const POSTER_SIZES = "(max-width: 767px) 46vw, (max-width: 1023px) 45vw, 360px"
const LEAD_POSTER_SIZES = "(max-width: 767px) 90vw, 420px"
const MODAL_POSTER_SIZES = "(max-width: 767px) 90vw, 420px"
const FOUR_COLUMNS = 4
const MODAL_TITLE_ID = "project-modal-title"
const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" }

// Link clicks must never also open the details modal.
const stopPropagation = (event) => event.stopPropagation()

function StatusLabel({ status }) {
  if (!STATUS_LABELS[status]) return null
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${STATUS_STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}

function StackChips({ stack, className = "" }) {
  if (!stack?.length) return null
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label="Technologies">
      {stack.map((name) => (
        <li className="rounded-full border border-border px-2.5 py-0.5 font-mono text-xs text-text" key={name}>{name}</li>
      ))}
    </ul>
  )
}

// Compact icon links on phones: they fill the card's bottom row as two equal 40px-tall
// columns (Live = primary, GitHub = secondary). A lone link spans the full width;
// empty links are hidden.
const ICON_LINK_BASE = "relative z-10 grid h-10 min-w-0 place-items-center rounded-lg border"
const LIVE_LINK = `${ICON_LINK_BASE} border-accent bg-accent font-semibold text-on-accent hover:border-accent-hover hover:bg-accent-hover active:bg-accent-hover`
const GITHUB_LINK = `${ICON_LINK_BASE} border-border bg-raised text-text hover:border-accent hover:text-accent`

function IconLinks({ project }) {
  if (!project.liveUrl && !project.repoUrl) return null
  const span = project.liveUrl && project.repoUrl ? "" : " col-span-2"
  return (
    <div className="mt-auto grid grid-cols-2 gap-2 pt-2 md:hidden">
      {project.liveUrl ? (
        <a href={project.liveUrl} {...EXTERNAL} onClick={stopPropagation} aria-label={`Open ${project.title} live site`} className={LIVE_LINK + span}>
          <FaArrowUpRightFromSquare aria-hidden="true" className="text-[0.95rem]" />
          <span className="sr-only">Live demo</span>
        </a>
      ) : null}
      {project.repoUrl ? (
        <a href={project.repoUrl} {...EXTERNAL} onClick={stopPropagation} aria-label={`Open ${project.title} on GitHub`} className={GITHUB_LINK + span}>
          <FaGithub aria-hidden="true" className="text-[0.95rem]" />
        </a>
      ) : null}
    </div>
  )
}

function ButtonLinks({ project, className = "" }) {
  if (!project.liveUrl && !project.repoUrl) return null
  return (
    <div className={`project-actions ${className}`}>
      {project.liveUrl ? (
        <a className="btn-primary relative z-10" href={project.liveUrl} {...EXTERNAL} onClick={stopPropagation} aria-label={`Open ${project.title} live site`}>
          <FaArrowUpRightFromSquare aria-hidden="true" /> Live
        </a>
      ) : null}
      {project.repoUrl ? (
        <a className="btn-secondary relative z-10" href={project.repoUrl} {...EXTERNAL} onClick={stopPropagation} aria-label={`Open ${project.title} on GitHub`}>
          <FaGithub aria-hidden="true" /> GitHub
        </a>
      ) : null}
    </div>
  )
}

// The whole card opens the details modal through one real <button> stretched over it
// (valid HTML: no links nested in a button). Links and the details toggle sit above it.
function ProjectCard({ project, onOpen }) {
  return (
    <Card className="project-card relative flex min-w-0 flex-col !p-2.5 md:!p-6">
      <button
        type="button"
        onClick={() => onOpen(project)}
        aria-label={`Show details for ${project.title}`}
        aria-haspopup="dialog"
        className="absolute inset-0 z-0 rounded-2xl"
      />
      {project.image ? (
        <div className="project-poster relative overflow-hidden">
          <Image src={project.image} alt={`${project.title} poster`} fill sizes={POSTER_SIZES} className="object-cover md:object-contain" />
        </div>
      ) : null}
      <div className="flex min-w-0 items-center justify-between gap-x-2 md:mb-2 md:flex-wrap">
        <h3 className="project-name truncate">{project.title}</h3>
        <span className="hidden md:inline-flex"><StatusLabel status={project.status} /></span>
      </div>
      <p className="mb-3 hidden text-sm leading-relaxed text-muted md:block">{project.summary}</p>
      <StackChips stack={project.stack} className="project-card-stack mb-4" />
      <IconLinks project={project} />
      <ButtonLinks project={project} />
    </Card>
  )
}

function ProjectDetails({ project, onClose }) {
  return (
    <div className="max-h-[92dvh] overflow-y-auto">
      <div className="grid gap-5 p-4 sm:p-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8">
        {project.image ? (
          <div className="relative aspect-[4/5] max-h-[45dvh] w-full overflow-hidden rounded-lg bg-bg md:max-h-none">
            <Image src={project.image} alt={`${project.title} poster`} fill sizes={MODAL_POSTER_SIZES} className="object-contain" />
          </div>
        ) : null}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h3 id={MODAL_TITLE_ID} className="text-2xl font-semibold tracking-tight">{project.title}</h3>
            <StatusLabel status={project.status} />
          </div>
          <p className="mt-3 leading-relaxed text-muted">{project.summary}</p>
          {project.problem ? (
            <div className="mt-5">
              <p className="eyebrow">Problem</p>
              <p className="mt-1 leading-relaxed text-text">{project.problem}</p>
            </div>
          ) : null}
          {project.outcome ? (
            <div className="mt-4">
              <p className="eyebrow">Outcome</p>
              <p className="mt-1 leading-relaxed text-text">{project.outcome}</p>
            </div>
          ) : null}
          <StackChips stack={project.stack} className="mt-5" />
          <div className="mt-6 flex flex-wrap gap-2">
            <ButtonLinks project={project} className="!mt-0 w-full sm:w-auto" />
            <button type="button" onClick={onClose} className="btn-secondary w-full sm:w-auto">Close</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// The first project gets the full width: poster on the left, its story on the right.
// Phones: the compact card, one size up.
function LeadProject({ project, onOpen }) {
  return (
    <Card className="project-card project-lead relative mt-8 flex min-w-0 flex-col !p-2.5 md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-center md:gap-8 md:!p-6 lg:gap-12">
      <button
        type="button"
        onClick={() => onOpen(project)}
        aria-label={`Show details for ${project.title}`}
        aria-haspopup="dialog"
        className="absolute inset-0 z-0 rounded-2xl"
      />
      {project.image ? (
        <div className="project-poster relative overflow-hidden">
          <Image src={project.image} alt={`${project.title} poster`} fill sizes={LEAD_POSTER_SIZES} className="object-cover md:object-contain" />
        </div>
      ) : null}
      <div className="flex min-w-0 flex-col">
        <div className="flex min-w-0 items-center gap-3">
          <h3 className="project-name truncate">{project.title}</h3>
          <StatusLabel status={project.status} />
        </div>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted md:mt-0 md:line-clamp-none md:text-base">{project.summary}</p>
        {project.outcome ? <p className="mt-4 hidden leading-relaxed text-text lg:block">{project.outcome}</p> : null}
        <StackChips stack={project.stack} className="project-card-stack mb-8 mt-6" />
        <IconLinks project={project} />
        <ButtonLinks project={project} className="md:max-w-xs" />
      </div>
    </Card>
  )
}

export default function ProjectGrid({ projects }) {
  const [selected, setSelected] = useState(null)
  const [lead, ...rest] = projects
  // Four in a row when that fills the rows, so no card is left alone on the last one.
  const columns = rest.length % FOUR_COLUMNS === 0 ? "project-grid-4 lg:grid-cols-4" : "lg:grid-cols-3"
  const closeModal = () => setSelected(null)

  return (
    <>
      <LeadProject project={lead} onOpen={setSelected} />
      {rest.length ? (
        <div className={`mt-3 grid grid-cols-2 gap-3 md:mt-5 md:gap-5 ${columns}`}>
          {rest.map((project) => (
            <ProjectCard key={project.id} project={project} onOpen={setSelected} />
          ))}
        </div>
      ) : null}
      <Modal isOpen={Boolean(selected)} onClose={closeModal} labelledBy={MODAL_TITLE_ID} className="!max-w-4xl">
        {selected ? <ProjectDetails project={selected} onClose={closeModal} /> : null}
      </Modal>
    </>
  )
}
