"use client"

import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import {
  FaAward,
  FaBrain,
  FaCheckCircle,
  FaChevronDown,
  FaCode,
  FaDesktop,
  FaExternalLinkAlt,
  FaMedal,
  FaMicrophone,
  FaMusic,
  FaRegFilePdf,
  FaShieldAlt,
  FaTimes,
} from "react-icons/fa"

import Reveal from "@/components/shared/Reveal"
import Section from "@/components/shared/Section"
import { certificateGroups } from "@/lib/data/certificates"
import { styles } from "@/lib/styles"

const iconMap = {
  award: FaAward,
  brain: FaBrain,
  code: FaCode,
  desktop: FaDesktop,
  medal: FaMedal,
  microphone: FaMicrophone,
  music: FaMusic,
  shield: FaShieldAlt,
}

const categoryIconMap = {
  "ai-tech": FaBrain,
  "tech-activity": FaCode,
  "web-development": FaCode,
  "cultural-achievement": FaMedal,
  "workshops-training": FaShieldAlt,
}

const pillClass = "inline-flex min-h-8 items-center rounded-full border px-3 text-xs font-semibold uppercase tracking-[0.12em]"
const accentPill = `${pillClass} border-accent/40 bg-accent/10 text-accent`
const mutedPill = `${pillClass} border-border bg-raised text-muted`

function shortGroupTitle(title) {
  return title.replace(/ Certificates$| Achievement$/, "")
}

function countLabel(count) {
  return `${count} ${count === 1 ? "certificate" : "certificates"}`
}

function certificateDetails(certificate) {
  return [
    ["Issuer", certificate.issuer],
    ["Date", certificate.date],
    ["Grade", certificate.grade],
    ["Duration", certificate.duration],
    ["Registration", certificate.registration],
    ["Venue", certificate.venue],
    ["Location", certificate.location],
    ["Partners", certificate.partners],
  ].filter(([, value]) => Boolean(value))
}

function CertificatePreview({ certificate, compact = false }) {
  if (certificate.fileType === "summary") {
    return (
      <div className="flex h-full min-h-[180px] flex-col justify-between overflow-hidden rounded-lg border border-border bg-raised p-5">
        <div className="h-1 w-20 rounded-full bg-accent" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Certificate Record</p>
          <p className="mt-3 text-lg font-black leading-tight text-text">{certificate.title}</p>
          <p className="mt-2 text-sm leading-6 text-muted">{certificate.issuer}</p>
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">{certificate.badge}</p>
      </div>
    )
  }

  if (certificate.fileType === "pdf") {
    return (
      <div className="flex h-full min-h-[180px] flex-col items-center justify-center gap-3 rounded-lg border border-border bg-raised p-5 text-center">
        <FaRegFilePdf className="text-4xl text-accent" aria-hidden="true" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">PDF Certificate</p>
          <p className="mt-2 text-sm font-semibold text-text">{certificate.title}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full min-h-[180px] overflow-hidden rounded-lg border border-border bg-raised">
      <Image
        src={certificate.file}
        alt={`${certificate.title} certificate`}
        width={1200}
        height={900}
        sizes={compact ? "(max-width: 1023px) 34vw, 320px" : "(max-width: 1023px) 90vw, 640px"}
        className={`h-full w-full ${compact ? "object-cover" : "object-contain"} bg-white`}
      />
    </div>
  )
}

function CertificateMeta({ certificate }) {
  return (
    <div className="mt-5 grid gap-2 text-xs text-muted sm:grid-cols-2">
      <p>
        <span className="text-text">Date:</span> {certificate.date}
      </p>
      {certificate.grade ? (
        <p>
          <span className="text-text">Grade:</span> <span className="font-black text-accent">{certificate.grade}</span>
        </p>
      ) : null}
      {certificate.duration ? (
        <p>
          <span className="text-text">Duration:</span> {certificate.duration}
        </p>
      ) : null}
      {certificate.location || certificate.venue ? (
        <p>
          <span className="text-text">Place:</span> {certificate.location || certificate.venue}
        </p>
      ) : null}
    </div>
  )
}

function TimelineCertificateItem({ certificate, isLast, onOpen }) {
  const Icon = iconMap[certificate.icon] || FaAward

  return (
    <div className="relative w-[72%] min-w-0 shrink-0 snap-start md:grid md:w-auto md:grid-cols-[72px_minmax(0,1fr)] md:gap-6">
      <button
        type="button"
        onClick={() => onOpen(certificate)}
        aria-label={certificate.title}
        className="flex h-full min-h-24 w-full flex-col items-start gap-2 rounded-lg border border-border bg-raised p-4 text-left text-sm text-text md:hidden"
      >
        <Icon aria-hidden="true" className="text-accent" />
        {certificate.shortTitle || certificate.title}
      </button>

      <div className="relative hidden md:block">
        {!isLast ? (
          <span className="absolute left-1/2 top-12 h-[calc(100%+24px)] w-px -translate-x-1/2 bg-border" aria-hidden="true" />
        ) : null}
        <span className="absolute left-1/2 top-7 z-10 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border border-accent/50 bg-bg">
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
        </span>
      </div>

      <article className="relative hidden min-h-[220px] w-full flex-col overflow-hidden rounded-2xl border border-border bg-raised p-4 sm:flex-row md:flex">
        <div className="sm:w-[34%] sm:min-w-[240px] lg:min-w-[300px]">
          <CertificatePreview certificate={certificate} compact />
        </div>

        <div className="flex flex-1 flex-col p-2 pt-5 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-accent/40 bg-accent/10 text-lg text-accent">
              <Icon aria-hidden="true" />
            </span>
            <span className={accentPill}>{certificate.badge}</span>
            <span className={mutedPill}>{certificate.categoryLabel}</span>
            {certificate.verified ? (
              <span className={`${accentPill} gap-1.5`}>
                <FaCheckCircle aria-hidden="true" /> Verified
              </span>
            ) : null}
            {certificate.id === "bteb-computer-office" ? <span className={accentPill}>BTEB</span> : null}
          </div>

          <h3 className="text-[20px] font-bold leading-tight tracking-[-0.02em] text-text">{certificate.title}</h3>
          <p className="mt-3 text-sm font-semibold text-text">{certificate.issuer}</p>
          <p className="mt-1 text-xs leading-5 text-muted">{certificate.issuerDetail}</p>
          <p className="mt-4 text-[14px] leading-7 text-muted">{certificate.caption}</p>

          <CertificateMeta certificate={certificate} />

          <div className="mt-auto flex flex-wrap gap-3 pt-6">
            <button type="button" onClick={() => onOpen(certificate)} className="btn-secondary flex-1">
              Quick View
            </button>
            {certificate.file ? (
              <a href={certificate.file} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1">
                View Certificate <FaExternalLinkAlt className="text-xs" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </article>
    </div>
  )
}

function CategoryAccordionCard({ group, isOpen, onToggle, onOpenCertificate }) {
  const Icon = categoryIconMap[group.id] || FaAward
  const panelId = `${group.id}-certificates-panel`
  const count = group.certificates.length

  return (
    <section
      data-expanded={isOpen}
      className={`overflow-hidden rounded-2xl border bg-surface ${isOpen ? "border-accent/60" : "border-border"}`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex min-h-11 w-full flex-col gap-5 p-5 text-left sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        <div className="flex w-full items-center gap-3 sm:hidden">
          <Icon aria-hidden="true" className="shrink-0 text-xl text-accent" />
          <span className="flex-1">
            <strong className="block">{shortGroupTitle(group.title)}</strong>
            <small className="text-muted">{countLabel(count)}</small>
          </span>
          <FaChevronDown aria-hidden="true" className={`shrink-0 text-muted ${isOpen ? "rotate-180" : ""}`} />
        </div>

        <div className="hidden min-w-0 gap-4 sm:flex">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-accent/40 bg-accent/10 text-2xl text-accent">
            <Icon aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted">Achievement Category</span>
            <span className="mt-2 block text-2xl font-black leading-tight text-text">{group.title}</span>
            <span className="mt-2 block text-sm leading-6 text-muted">{group.description}</span>
          </span>
        </div>

        <span className="hidden shrink-0 items-center gap-4 sm:flex sm:pl-5">
          <span>
            <span className="block text-right text-3xl font-black text-accent">{count}</span>
            <span className="block text-xs font-bold uppercase tracking-[0.18em] text-muted">Certificates</span>
          </span>
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-raised text-text" aria-hidden="true">
            <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.24 }}>
              <FaChevronDown />
            </motion.span>
          </span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            id={panelId}
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 24 }}
            className="overflow-hidden"
          >
            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto border-t border-border px-5 pb-6 pt-6 sm:px-6 md:block md:space-y-7 md:overflow-visible lg:px-8">
              {group.certificates.map((certificate, index) => (
                <TimelineCertificateItem
                  key={certificate.id}
                  certificate={certificate}
                  isLast={index === count - 1}
                  onOpen={onOpenCertificate}
                />
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  )
}

function CertificateModal({ certificate, onClose }) {
  const details = useMemo(() => certificateDetails(certificate), [certificate])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg/90 p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-surface"
        onClick={(event) => event.stopPropagation()}
      >
        <CertificateModalBody certificate={certificate} details={details} onClose={onClose} />
      </div>
    </motion.div>
  )
}

function CertificateModalBody({ certificate, details, onClose }) {
  return (
    <>
      <div className="flex items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
        <div>
          <span className={accentPill}>{certificate.badge}</span>
          <h3 className="mt-4 text-2xl font-bold leading-tight text-text sm:text-3xl">{certificate.title}</h3>
          <p className="mt-2 text-sm text-muted">{certificate.caption}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close certificate preview"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-raised text-text hover:border-accent"
        >
          <FaTimes aria-hidden="true" />
        </button>
      </div>

      <div className="grid max-h-[calc(92vh-130px)] gap-5 overflow-y-auto p-5 sm:p-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <div className="min-h-[320px] overflow-hidden rounded-2xl border border-border bg-bg">
          {certificate.fileType === "summary" ? (
            <CertificatePreview certificate={certificate} />
          ) : certificate.fileType === "pdf" ? (
            <iframe
              src={`${certificate.file}#toolbar=1&navpanes=0`}
              title={`${certificate.title} preview`}
              className="h-[72vh] min-h-[420px] w-full"
            />
          ) : (
            <Image
              src={certificate.file}
              alt={`${certificate.title} certificate`}
              width={1200}
              height={900}
              sizes="(max-width: 1023px) 90vw, 640px"
              className="h-full max-h-[72vh] w-full bg-white object-contain"
            />
          )}
        </div>

        <div className="space-y-3">
          {details.map(([label, value]) => (
            <div key={label} className="rounded-lg border border-border bg-raised p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">{label}</p>
              <p className="mt-2 text-sm leading-6 text-text">{value}</p>
            </div>
          ))}
          {certificate.file ? (
            <a href={certificate.file} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
              View Full Certificate <FaExternalLinkAlt className="text-xs" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </>
  )
}

export default function CertificatesSection() {
  const [openCategory, setOpenCategory] = useState(null)
  const [selectedCertificate, setSelectedCertificate] = useState(null)

  const toggleCategory = (id) => setOpenCategory((current) => (current === id ? null : id))
  const closeCertificate = () => setSelectedCertificate(null)

  return (
    <MotionConfig reducedMotion="user">
      <Section id="certificates">
        <Reveal className="text-center sm:text-left">
          <p className={styles.sectionSubText}>Verified Credentials</p>
          <h2 className={styles.sectionHeadText}>Certificates & Achievements.</h2>
          <div className="mx-auto mt-5 h-1 w-32 rounded-full bg-accent sm:mx-0" />
        </Reveal>

        <Reveal as="p" delay={0.1} className="mt-5 max-w-3xl text-[16px] leading-8 text-muted">
          A curated record of AI learning, software development, leadership, and structured training achievements.
          Choose a category to expand the achievement timeline and verify each certificate.
        </Reveal>

        <div className="mt-8 grid gap-3 sm:block sm:space-y-5">
          {certificateGroups.map((group) => (
            <CategoryAccordionCard
              key={group.id}
              group={group}
              isOpen={openCategory === group.id}
              onToggle={() => toggleCategory(group.id)}
              onOpenCertificate={setSelectedCertificate}
            />
          ))}
        </div>

        <AnimatePresence>
          {selectedCertificate ? (
            <CertificateModal certificate={selectedCertificate} onClose={closeCertificate} />
          ) : null}
        </AnimatePresence>
      </Section>
    </MotionConfig>
  )
}
