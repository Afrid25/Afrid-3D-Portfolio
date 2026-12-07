"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { navLinks } from "@/lib/data/navigation"
import { siteConfig } from "@/lib/data/site"

const ACTIVE_OFFSET_PX = 130
const DESKTOP_QUERY = "(min-width: 1024px)"

// The section whose top has scrolled past the navbar is the active one.
function findActiveSection() {
  const current = navLinks
    .map(({ id }) => document.getElementById(id))
    .filter(Boolean)
    .filter((element) => element.getBoundingClientRect().top <= ACTIVE_OFFSET_PX)
    .sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)[0]
  return current?.id || "top"
}

export default function Navbar() {
  const sheet = useRef(null)
  const pathname = usePathname()
  const isHome = pathname === "/"
  const [active, setActive] = useState("top")

  useEffect(() => {
    if (!isHome) return undefined
    const update = () => setActive(findActiveSection())
    const wide = window.matchMedia(DESKTOP_QUERY)
    const closeOnDesktop = () => {
      if (wide.matches) sheet.current?.close()
    }
    window.addEventListener("scroll", update, { passive: true })
    wide.addEventListener("change", closeOnDesktop)
    return () => {
      window.removeEventListener("scroll", update)
      wide.removeEventListener("change", closeOnDesktop)
    }
  }, [isHome])

  const closeSheet = () => sheet.current?.close()
  const openSheet = () => sheet.current?.showModal()
  const currentFor = (id) => (isHome && active === id ? "location" : undefined)

  const links = navLinks.map(({ id, title }) => (
    <Link
      key={id}
      href={`/#${id}`}
      onClick={closeSheet}
      aria-current={currentFor(id)}
      className="block py-3 text-sm text-secondary hover:text-white aria-[current=location]:text-sky-300"
    >
      {title}
    </Link>
  ))
  const resume = (
    <a href={siteConfig.resume.downloadUrl} download className="action">
      Resume
    </a>
  )

  return (
    <nav aria-label="Primary" className="glass-nav fixed z-40">
      <div className="nav-inner flex min-h-16 items-center justify-between">
        <Link href="/#top" className="rgb-brand font-bold tracking-[.22em]">
          AFRID
        </Link>
        <div className="hidden items-center gap-5 lg:flex">
          {links}
          {resume}
        </div>
        <button className="action lg:hidden" onClick={openSheet} aria-haspopup="dialog">
          Menu
        </button>
        <dialog
          ref={sheet}
          aria-label="Navigation"
          className="ml-auto mr-0 h-dvh max-h-none w-72 bg-slate-900 p-6 text-white backdrop:bg-black/60"
        >
          <button className="action mb-3" onClick={closeSheet}>
            Close menu
          </button>
          {links}
          {resume}
        </dialog>
      </div>
    </nav>
  )
}
