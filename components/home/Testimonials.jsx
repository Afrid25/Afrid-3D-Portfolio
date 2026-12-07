import Image from "next/image"

import Reveal from "@/components/shared/Reveal"
import Section from "@/components/shared/Section"
import SectionHeading from "@/components/shared/SectionHeading"

// Real testimonials only. Renders nothing until one is published in /admin.
export default function Testimonials({ items = [] }) {
  if (!items.length) return null

  return (
    <Section id="testimonials">
      <SectionHeading eyebrow="Kind words" title="Testimonials." />
      <ul className="mt-10 grid gap-5 md:grid-cols-2">
        {items.map((item, index) => (
          <Reveal as="li" key={item.id} delay={index * 0.08} className="rounded-2xl border border-border bg-surface p-6">
            <blockquote className="text-base leading-8 text-text">“{item.quote}”</blockquote>
            <div className="mt-5 flex items-center gap-3">
              {item.avatar ? <Image src={item.avatar} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" /> : null}
              <div>
                <p className="font-semibold text-text">{item.name}</p>
                {item.role ? <p className="text-sm text-muted">{item.role}</p> : null}
              </div>
              {item.sourceUrl ? (
                <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex min-h-11 items-center text-sm text-accent hover:text-accent-hover">
                  Source
                </a>
              ) : null}
            </div>
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}
