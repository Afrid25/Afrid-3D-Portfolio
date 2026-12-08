import Image from "next/image"
import { FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa"

import IntroVideoButton from "@/components/home/IntroVideoButton"

const HERO_SOCIALS = [
  { key: "github", label: "GitHub", Icon: FaGithub },
  { key: "linkedin", label: "LinkedIn", Icon: FaLinkedin },
  { key: "facebook", label: "Facebook", Icon: FaFacebook },
]

export default function Hero({ settings }) {
  const greetingName = settings.alternateNames?.[0] || settings.name
  const socials = HERO_SOCIALS.filter(({ key }) => settings.socials?.[key])
  const tickerText = (settings.tickerItems || []).join(" · ")
  const introVideoId = settings.introVideoYoutubeId

  return (
    <section id="top" aria-labelledby="intro-title" className="bg-bg">
      <div className="hero-layout portfolio-wrap grid items-center gap-10 pb-10 pt-28 md:grid-cols-[1.6fr_1fr] md:pb-12 md:pt-28">
        <div className="hero-copy">
          <p className="eyebrow">Hi, I’m {greetingName}</p>
          <h1 id="intro-title" className="mt-6 text-5xl font-semibold tracking-tight sm:text-7xl">
            {settings.name}
          </h1>
          <p className="mt-4 text-xl text-text sm:text-3xl">{settings.roleLine}</p>
          {settings.location ? <p className="mt-2 text-xs text-muted md:hidden">{settings.location}</p> : null}
          <p className="mt-5 hidden max-w-xl leading-7 text-muted md:block">{settings.heroText}</p>
        </div>

        <div className="hero-links">
          <div className="hero-actions flex flex-wrap items-center gap-2">
            <a className="btn-primary" href="#projects">View my projects</a>
            {settings.resumeUrl ? (
              <>
                <a className="btn-secondary" href={settings.resumeUrl} target="_blank" rel="noopener noreferrer">
                  View Resume
                </a>
                <a className="text-link" href={settings.resumeUrl} download aria-label="Download resume (PDF)">
                  Download
                </a>
              </>
            ) : null}
          </div>
          {socials.length || introVideoId ? (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {introVideoId ? <IntroVideoButton youtubeId={introVideoId} name={settings.name} /> : null}
              {socials.map(({ key, label, Icon }) => (
                <a key={key} className="hero-social" aria-label={label} href={settings.socials[key]} target="_blank" rel="noopener noreferrer">
                  <Icon aria-hidden="true" />
                </a>
              ))}
            </div>
          ) : null}
        </div>

        {settings.profileImage ? (
          <div className="portrait-frame">
            <Image
              src={settings.profileImage}
              width={640}
              height={960}
              alt={settings.name}
              priority
              sizes="(max-width: 767px) 176px, 320px"
              className="mx-auto aspect-[4/5] w-full max-w-xs bg-raised object-cover object-top"
            />
          </div>
        ) : null}

        {tickerText ? (
          <aside className="update-strip" aria-label="Upcoming updates">
            <strong>Up next</strong>
            <div className="update-window">
              <span>{tickerText}</span>
            </div>
          </aside>
        ) : null}
      </div>
    </section>
  )
}
