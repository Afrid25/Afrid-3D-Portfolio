import Reveal from "@/components/shared/Reveal"
import Section from "@/components/shared/Section"
import SectionHeading from "@/components/shared/SectionHeading"

// Each line of the description is one bullet point.
function toPoints(description = "") {
  return description.split("\n").map((line) => line.trim()).filter(Boolean)
}

// One stop on the line: date and place on the left from 768px, above the title on phones.
function JourneyItem({ item }) {
  const points = toPoints(item.description)
  return (
    <Reveal as="li" className="journey-item">
      <div className="font-mono text-xs uppercase tracking-[0.12em] text-muted md:pt-1.5">
        {item.period ? <p>{item.period}</p> : null}
        <p className="mt-1 text-text">{item.org}</p>
      </div>
      <div className="mt-2 md:mt-0">
        <h3 className="text-xl font-semibold tracking-[-0.02em] text-text md:text-2xl">{item.title}</h3>
        <details className="sm:hidden">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm text-accent">Details</summary>
          <ul className="space-y-2 text-sm text-muted">
            {points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </details>
        <ul className="mt-3 hidden max-w-2xl space-y-2 sm:block">
          {points.map((point) => (
            <li key={point} className="text-sm leading-6 text-muted md:text-base md:leading-7">{point}</li>
          ))}
        </ul>
      </div>
    </Reveal>
  )
}

export default function Journey({ items = [] }) {
  if (!items.length) return null

  return (
    <Section id="journey">
      <SectionHeading eyebrow="Growth Areas" title="Technical Journey." />
      <Reveal as="p" delay={0.1} className="mt-4 max-w-3xl text-[16px] leading-8 text-muted">
        The areas that shape how I learn, design, and build as a developer.
      </Reveal>
      <ol className="mt-10">
        {items.map((item) => (
          <JourneyItem key={item.id} item={item} />
        ))}
      </ol>
    </Section>
  )
}
