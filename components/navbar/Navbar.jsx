"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { FaBars, FaXmark } from "react-icons/fa6"

import useActiveSection from "@/lib/hooks/useActiveSection"
import { navLinks } from "@/lib/data/navigation"

const PANEL_ID = "site-menu"
const sectionIds = navLinks.map(({ id }) => id)

// Header: logo left; "Video Editing" + "Menu" right. Every section link and the
// resume live in the dropdown under Menu (a disclosure, not a modal).
export default function Navbar({ resumeUrl, showVideoPage = false }) {
  const navRef = useRef(null)
  const buttonRef = useRef(null)
  const panelRef = useRef(null)
  const pathname = usePathname()
  const active = useActiveSection(sectionIds, pathname === "/")
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return undefined

    panelRef.current?.querySelector("a")?.focus()

    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return
      setIsOpen(false)
      buttonRef.current?.focus()
    }
    const handlePointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("pointerdown", handlePointerDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("pointerdown", handlePointerDown)
    }
  }, [isOpen])

  // Close when keyboard focus leaves the header (e.g. Tab past the last item).
  const handleBlur = (event) => {
    if (isOpen && event.relatedTarget && !navRef.current?.contains(event.relatedTarget)) setIsOpen(false)
  }
  const closeMenu = () => setIsOpen(false)
  const toggleMenu = () => setIsOpen((open) => !open)

  return (
    <nav ref={navRef} aria-label="Primary" className="site-nav fixed z-40" onBlur={handleBlur}>
      <div className="nav-inner relative flex min-h-14 items-center justify-between gap-2 md:min-h-16">
        <Link href="/#top" className="brand flex min-h-11 items-center">
          AFRID
        </Link>

        <div className="flex items-center gap-2">
          {showVideoPage ? (
            <Link href="/video" className="btn-secondary" aria-current={pathname.startsWith("/video") ? "page" : undefined}>
              <span className="md:hidden">Video</span>
              <span className="hidden md:inline">Video Editing</span>
            </Link>
            ) : null}
          <button
            ref={buttonRef}
            type="button"
            onClick={toggleMenu}
            aria-expanded={isOpen}
            aria-controls={PANEL_ID}
            aria-label="Menu"
            className="btn-secondary w-11 !px-0 md:w-auto md:!px-[1.15rem]"
          >
            {isOpen ? <FaXmark aria-hidden="true" className="md:hidden" /> : <FaBars aria-hidden="true" className="md:hidden" />}
            <span className="hidden md:inline">Menu</span>
          </button>
        </div>

        <div
          ref={panelRef}
          id={PANEL_ID}
          hidden={!isOpen}
          className="absolute inset-x-3 top-full mt-2 rounded-2xl border border-border bg-surface p-2 shadow-2xl shadow-black/50 md:left-auto md:right-[clamp(1.15rem,3vw,2.5rem)] md:w-64"
        >
          <ul>
            {navLinks.map(({ id, title }) => (
              <li key={id}>
                <Link
                  href={`/#${id}`}
                  onClick={closeMenu}
                  aria-current={active === id ? "location" : undefined}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm text-muted hover:bg-raised hover:text-text aria-[current=location]:bg-accent/10 aria-[current=location]:text-accent"
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
          {resumeUrl ? (
            <div className="mt-2 flex items-center gap-1 border-t border-border pt-2">
              <a href={resumeUrl} target="_blank" rel="noopener noreferrer" onClick={closeMenu} className="btn-primary flex-1">
                View Resume
              </a>
              <a href={resumeUrl} download onClick={closeMenu} className="text-link px-3" aria-label="Download resume (PDF)">
                Download
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </nav>
  )
}
