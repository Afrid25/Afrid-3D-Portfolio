import { FaLinkedin } from "react-icons/fa6"

import { ROLE_LINE, siteConfig } from "@/lib/data/site"

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-surface">
      <div className="portfolio-wrap flex flex-wrap items-center justify-between gap-5 py-10">
        <p>
          © {year} {siteConfig.name}
          <br />
          <span className="text-sm text-muted">{ROLE_LINE}</span>
        </p>
        <div className="flex flex-wrap gap-x-5 text-accent">
          <a className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-accent-hover" href="https://github.com/Afrid25">GitHub</a>
          <a href={siteConfig.linkedInUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 hover:text-accent-hover">
            <FaLinkedin aria-hidden="true" />
            LinkedIn
          </a>
          <a className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-accent-hover" href={`mailto:${siteConfig.email}`}>Email</a>
          <a className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-accent-hover" href="https://wa.me/8801849667752">WhatsApp</a>
        </div>
      </div>
    </footer>
  )
}
