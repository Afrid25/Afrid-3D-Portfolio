import Reveal from "@/components/shared/Reveal"
import Section from "@/components/shared/Section"
import SectionHeading from "@/components/shared/SectionHeading"
import LiteYouTube from "@/components/ui/LiteYouTube"

// A blank line in the about text starts a new paragraph.
function toParagraphs(text = "") {
  return text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean)
}

export default function About({ settings }) {
  const paragraphs = toParagraphs(settings.aboutText)
  const highlights = settings.highlights || []
  const place = settings.education || settings.location

  return (
    <Section id="about">
      <SectionHeading eyebrow="About Me" title="Clean work, clear intent." />

      <Reveal delay={0.1} className="mt-10 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <div className="about-panel rounded-2xl border border-border bg-surface p-8 sm:p-10">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className={`max-w-2xl text-base leading-8 sm:text-lg ${index ? "mt-5 text-muted" : "text-text"}`}>
              {paragraph}
            </p>
          ))}

          {settings.introVideoYoutubeId ? (
            <div className="mt-8 max-w-2xl">
              <LiteYouTube id={settings.introVideoYoutubeId} title={`Intro video: ${settings.name}`} thumbnail={settings.introThumbnail} />
            </div>
          ) : null}

          <div className="mt-10 flex flex-wrap items-center gap-4">
            {settings.resumeUrl ? (
              <a href={settings.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                View Resume
              </a>
            ) : null}
            {place ? <span className="text-sm font-mono uppercase tracking-[0.12em] text-muted">{place}</span> : null}
          </div>

          {settings.availability ? (
            <details className="mt-4 rounded-lg border border-border bg-raised px-3">
              <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">Availability</summary>
              <p className="pb-3 text-lg font-medium text-text">{settings.availability}</p>
            </details>
          ) : null}
        </div>

        {highlights.length ? (
          <aside className="grid gap-4">
            {highlights.map((item) => (
              <article key={item.label} className="rounded-2xl border border-border bg-surface p-6">
                <p className="text-sm font-mono uppercase tracking-[0.12em] text-muted">{item.label}</p>
                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-text">{item.value}</h3>
                {item.description ? <p className="mt-3 text-sm leading-7 text-muted">{item.description}</p> : null}
              </article>
            ))}
          </aside>
        ) : null}
      </Reveal>
    </Section>
  )
}
