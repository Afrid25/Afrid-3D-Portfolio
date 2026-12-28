import Image from "next/image"

import Reveal from "@/components/shared/Reveal"
import Section from "@/components/shared/Section"
import SectionHeading from "@/components/shared/SectionHeading"

const STAGGER_SECONDS = 0.04
const TIERS = [
  { id: "core", title: "Core stack" },
  { id: "familiar", title: "Familiar" },
]

function SkillCard({ skill, index }) {
  return (
    <Reveal as="li" delay={index * STAGGER_SECONDS} className="rounded-2xl border border-border bg-surface px-4 py-5 text-center">
      {skill.icon ? (
        <Image src={skill.icon} alt="" width={240} height={240} sizes="44px" className="mx-auto h-11 w-11 object-contain" />
      ) : null}
      <p className="mt-4 text-sm font-medium text-text">{skill.name}</p>
    </Reveal>
  )
}

export default function Skills({ skills = [] }) {
  const tiers = TIERS.map((tier) => ({ ...tier, items: skills.filter((skill) => skill.tier === tier.id) })).filter((tier) => tier.items.length)
  if (!tiers.length) return null

  return (
    <Section id="skills" isBand>
      <SectionHeading eyebrow="Skills" title="Technologies." />
      <Reveal as="p" delay={0.1} className="mt-4 max-w-3xl text-[16px] leading-8 text-muted">
        A focused toolkit for building responsive interfaces, smooth product flows, and practical web applications
        without unnecessary complexity.
      </Reveal>

      {tiers.map((tier) => (
        <div key={tier.id} className="mt-10">
          <h3 className="text-sm font-semibold font-mono uppercase tracking-[0.12em] text-muted">{tier.title}</h3>
          <ul className="skills-row mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {tier.items.map((skill, index) => (
              <SkillCard key={skill.id} skill={skill} index={index} />
            ))}
          </ul>
        </div>
      ))}
    </Section>
  )
}
