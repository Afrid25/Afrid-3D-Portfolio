import Reveal from "@/components/shared/Reveal"
import Section from "@/components/shared/Section"
import SectionHeading from "@/components/shared/SectionHeading"

const STAGGER_SECONDS = 0.12

// Each line of the description is one bullet point.
function toPoints(description = "") {
  return description.split("\n").map((line) => line.trim()).filter(Boolean)
}

function JourneyCard({ item, index }) {
  const points = toPoints(item.description)
  return (
    <Reveal as="article" delay={index * STAGGER_SECONDS} className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6">
      {item.period ? <span className="text-xs font-mono uppercase tracking-[0.12em] text-muted">{item.period}</span> : null}
      <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-text">{item.title}</h3>
      <p className="mt-2 text-sm font-mono uppercase tracking-[0.12em] text-muted">{item.org}</p>

      <details className="mt-4 sm:hidden">
        <summary>Details</summary>
        <ul>
          {points.map((point) => (
            <li className="mt-2" key={point}>{point}</li>
          ))}
        </ul>
      </details>
      <ul className="mt-6 hidden space-y-3 sm:block">
        {points.map((point) => (
          <li key={point} className="flex gap-3 text-sm leading-7 text-muted">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

export default function Journey({ items = [] }) {
  if (!items.length) return null

  return (
    <Section id="journey">
      <SectionHeading eyebrow="Growth Areas" title="Technical Journey." className="text-center" />
      <Reveal as="p" delay={0.1} className="mx-auto mt-4 max-w-3xl text-center text-[16px] leading-8 text-muted">
        The areas that shape how I learn, design, and build as a developer.
      </Reveal>
      <div className="journey-grid mt-10 grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => (
          <JourneyCard key={item.id} item={item} index={index} />
        ))}
      </div>
    </Section>
  )
}
