"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import useActiveSection from "@/hooks/useActiveSection"
import { navLinks } from "@/lib/data/navigation"
import { siteConfig } from "@/lib/data/site"

const DESKTOP_QUERY = "(min-width: 1024px)"
const sectionIds = navLinks.map(({ id }) => id)

// Below 768px this is a compact header bar (the tab bar handles the main jumps);
// from 768px it is the floating top navbar.
export default function Navbar() {
  const sheet = useRef(null)
  const pathname = usePathname()
  const active = useActiveSection(sectionIds, pathname === "/")
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    const wide = window.matchMedia(DESKTOP_QUERY)
    const closeOnDesktop = () => {
      if (wide.matches) sheet.current?.close()
    }
    wide.addEventListener("change", closeOnDesktop)
    return () => wide.removeEventListener("change", closeOnDesktop)
  }, [])

  const closeSheet = () => sheet.current?.close()
  const openSheet = () => {
    sheet.current?.showModal()
    setIsMenuOpen(true)
  }

  const links = navLinks.map(({ id, title }) => (
    <Link
      key={id}
      href={`/#${id}`}
      onClick={closeSheet}
      aria-current={active === id ? "location" : undefined}
      className="flex min-h-11 min-w-11 items-center text-sm text-muted hover:text-text aria-[current=location]:text-accent"
    >
      {title}
    </Link>
  ))
  const resume = (
    <a href={siteConfig.resume.downloadUrl} download className="btn-secondary">
      Resume
    </a>
  )

  return (
    <nav aria-label="Primary" className="site-nav fixed z-40">
      <div className="nav-inner flex min-h-14 items-center justify-between md:min-h-16">
        <Link href="/#top" className="brand flex min-h-11 items-center">
          AFRID
        </Link>
        <div className="hidden items-center gap-5 lg:flex">
          {links}
          {resume}
        </div>
        <button
          type="button"
          className="btn-secondary lg:hidden"
          onClick={openSheet}
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
          aria-controls="nav-sheet"
        >
          Menu
        </button>
        <dialog
          ref={sheet}
          id="nav-sheet"
          aria-label="Navigation"
          onClose={() => setIsMenuOpen(false)}
          className="ml-auto mr-0 h-dvh max-h-none w-72 max-w-[85vw] border-l border-border bg-surface p-6 text-text backdrop:bg-bg/80"
        >
          <button type="button" className="btn-secondary mb-3" onClick={closeSheet}>
            Close menu
          </button>
          {links}
          <div className="mt-4">{resume}</div>
        </dialog>
      </div>
    </nav>
  )
}
