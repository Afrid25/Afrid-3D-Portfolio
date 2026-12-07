import Reveal from "@/components/shared/Reveal"
import Section from "@/components/shared/Section"
import SectionHeading from "@/components/shared/SectionHeading"
import { profileHighlights, siteConfig } from "@/lib/data/site"

export default function About() {
  return (
    <Section id="about">
      <SectionHeading eyebrow="About Me" title="Clean work, clear intent." />

      <Reveal delay={0.1} className="mt-10 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <div className="about-panel rounded-2xl border border-border bg-surface p-8 sm:p-10">
          <p className="max-w-2xl text-base leading-8 text-text sm:text-lg">{siteConfig.about}</p>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted sm:text-lg">{siteConfig.summary}</p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a href={siteConfig.resume.downloadUrl} download aria-label="Download my CV as PDF" className="btn-primary">
              {siteConfig.resume.label}
            </a>
            <span className="text-sm uppercase tracking-[0.2em] text-muted">{siteConfig.location}</span>
          </div>

          <details className="mt-4 rounded-lg border border-border bg-raised px-3">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">Availability</summary>
            <p className="pb-3 text-lg font-medium text-text">{siteConfig.availability}</p>
          </details>
        </div>

        <aside className="grid gap-4">
          {profileHighlights.map((item) => (
            <article key={item.label} className="rounded-2xl border border-border bg-surface p-6">
              <p className="text-sm uppercase tracking-[0.2em] text-muted">{item.label}</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-text">{item.value}</h3>
              <p className="mt-3 text-sm leading-7 text-muted">{item.description}</p>
            </article>
          ))}
        </aside>
      </Reveal>
    </Section>
  )
}
