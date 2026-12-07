import { FaLinkedin } from "react-icons/fa6"

import { siteConfig } from "@/lib/data/site"

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-slate-700">
      <div className="portfolio-wrap flex flex-wrap items-center justify-between gap-5 py-10">
        <p>
          © {year} {siteConfig.name}
          <br />
          <span className="text-sm text-secondary">Full-stack developer</span>
        </p>
        <div className="flex flex-wrap gap-5 text-sky-300">
          <a href="https://github.com/Afrid25">GitHub</a>
          <a href={siteConfig.linkedInUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5">
            <FaLinkedin aria-hidden="true" />
            LinkedIn
          </a>
          <a href={`mailto:${siteConfig.email}`}>Email</a>
          <a href="https://wa.me/8801849667752">WhatsApp</a>
        </div>
      </div>
    </footer>
  )
}
