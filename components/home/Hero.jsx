import Image from "next/image"
import { FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa"

import { ROLE_LINE, siteConfig, socialLinks } from "@/lib/data/site"

const facebookUrl = socialLinks.find((link) => link.name === "Facebook").href

export default function Hero() {
  return (
    <section id="top" aria-labelledby="intro-title" className="bg-bg">
      <div className="hero-layout portfolio-wrap grid items-center gap-10 pb-10 pt-28 md:grid-cols-[1.6fr_1fr] md:pb-12 md:pt-28">
        <div className="hero-copy">
          <p className="eyebrow">Hi, I’m Afrid</p>
          <h1 id="intro-title" className="mt-6 text-5xl font-semibold tracking-tight sm:text-7xl">
            MD Afrid Foisal Opu
          </h1>
          <p className="mt-4 text-xl text-text sm:text-3xl">{ROLE_LINE}</p>
          <p className="mt-2 text-xs text-muted md:hidden">CSE at IIUC</p>
          <p className="mt-5 hidden max-w-xl leading-7 text-muted md:block">
            Computer Science and Engineering student at International Islamic University Chittagong (IIUC). I build web
            apps with React, Next.js, Node.js, Express.js and MongoDB, and I edit videos.
          </p>
        </div>

        <div className="hero-links">
          <div className="hero-actions flex gap-2">
            <a className="btn-primary" href="#projects">View my projects</a>
            <a className="btn-secondary" href={siteConfig.resume.downloadUrl} download>Download resume</a>
          </div>
          <div className="mt-2 flex gap-2">
            <a className="hero-social" aria-label="GitHub" href="https://github.com/Afrid25"><FaGithub aria-hidden="true" /></a>
            <a className="hero-social" aria-label="LinkedIn" href={siteConfig.linkedInUrl} target="_blank" rel="noopener noreferrer"><FaLinkedin aria-hidden="true" /></a>
            <a className="hero-social" aria-label="Facebook" href={facebookUrl}><FaFacebook aria-hidden="true" /></a>
          </div>
        </div>

        <div className="portrait-frame">
          <Image
            src="/seo/afrid-profile.webp"
            width={640}
            height={960}
            alt="MD Afrid Foisal Opu"
            priority
            sizes="(max-width: 767px) 176px, 320px"
            className="mx-auto aspect-[4/5] w-full max-w-xs bg-raised object-cover object-top"
          />
        </div>

        <aside className="update-strip" aria-label="Upcoming updates">
          <strong>Up next</strong>
          <div className="update-window">
            <span>Bookeeds development updates · Portfolio video-editing showcase</span>
          </div>
        </aside>
      </div>
    </section>
  )
}
