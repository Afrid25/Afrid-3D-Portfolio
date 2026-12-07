import Image from "next/image"

import Reveal from "@/components/shared/Reveal"
import Section from "@/components/shared/Section"
import SectionHeading from "@/components/shared/SectionHeading"
import { experiences } from "@/lib/data/home"

const STAGGER_SECONDS = 0.12

function ExperienceCard({ experience, index }) {
  return (
    <Reveal
      as="article"
      delay={index * STAGGER_SECONDS}
      className="flex h-full flex-col rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-[0_24px_70px_-50px_rgba(56,189,248,0.28)]"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-black/30">
          <Image src={experience.icon} alt="" width={64} height={64} sizes="28px" className="h-7 w-7 object-contain" />
        </div>
        <span className="text-xs uppercase tracking-[0.24em] text-white/40">{experience.date}</span>
      </div>

      <h3 className="mt-6 text-2xl font-semibold tracking-[-0.03em] text-white">{experience.title}</h3>
      <p className="mt-2 text-sm uppercase tracking-[0.24em] text-white/45">{experience.company_name}</p>

      <details className="mt-4 sm:hidden">
        <summary>Details</summary>
        <ul>
          {experience.points.map((point) => (
            <li className="mt-2" key={point}>{point}</li>
          ))}
        </ul>
      </details>
      <ul className="mt-6 hidden space-y-3 sm:block">
        {experience.points.map((point) => (
          <li key={point} className="flex gap-3 text-sm leading-7 text-white/65">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38bdf8]" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

export default function Journey() {
  return (
    <Section id="journey">
      <SectionHeading eyebrow="Growth Areas" title="Technical Journey." className="text-center" />

      <Reveal as="p" delay={0.1} className="mx-auto mt-4 max-w-3xl text-center text-[16px] leading-8 text-white/60">
        Four areas that shape how I learn, design, and build as a developer.
      </Reveal>

      <div className="journey-grid mt-10 grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-2 lg:grid-cols-4">
        {experiences.map((experience, index) => (
          <ExperienceCard key={experience.title} experience={experience} index={index} />
        ))}
      </div>
    </Section>
  )
}
