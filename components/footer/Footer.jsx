import { FaLinkedin } from "react-icons/fa6"

const linkClass = "inline-flex min-h-11 min-w-11 items-center justify-center hover:text-accent-hover"

export default function Footer({ settings }) {
  const year = new Date().getFullYear()
  const socials = settings?.socials || {}

  return (
    <footer className="border-t border-border bg-surface">
      <div className="portfolio-wrap flex flex-wrap items-center justify-between gap-5 py-10">
        <p>
          © {year} {settings?.name}
          <br />
          <span className="text-sm text-muted">{settings?.roleLine}</span>
        </p>
        <div className="flex flex-wrap gap-x-5 text-accent">
          {socials.github ? <a className={linkClass} href={socials.github}>GitHub</a> : null}
          {socials.linkedin ? (
            <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" className={`${linkClass} gap-1.5`}>
              <FaLinkedin aria-hidden="true" />
              LinkedIn
            </a>
          ) : null}
          {socials.email ? <a className={linkClass} href={`mailto:${socials.email}`}>Email</a> : null}
          {socials.whatsapp ? <a className={linkClass} href={socials.whatsapp}>WhatsApp</a> : null}
        </div>
      </div>
    </footer>
  )
}
