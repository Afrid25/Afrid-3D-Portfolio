import Image from "next/image"

import Reveal from "@/components/shared/Reveal"
import Section from "@/components/shared/Section"
import SectionHeading from "@/components/shared/SectionHeading"
import { technologies } from "@/lib/data/home"

const STAGGER_SECONDS = 0.04

export default function Skills() {
  return (
    <Section id="skills">
      <SectionHeading eyebrow="Core Stack" title="Technologies." />

      <Reveal as="p" delay={0.1} className="mt-4 max-w-3xl text-[16px] leading-8 text-white/60">
        A focused toolkit for building responsive interfaces, smooth product flows, and practical web applications
        without unnecessary complexity.
      </Reveal>

      <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {technologies.map((technology, index) => (
          <Reveal
            as="article"
            key={technology.name}
            delay={index * STAGGER_SECONDS}
            className="rounded-[24px] border border-white/10 bg-white/[0.04] px-4 py-5 text-center shadow-[0_20px_60px_-50px_rgba(56,189,248,0.28)]"
          >
            <Image src={technology.icon} alt="" width={240} height={240} sizes="44px" className="mx-auto h-11 w-11 object-contain" />
            <p className="mt-4 text-sm font-medium text-white">{technology.name}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
