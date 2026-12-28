"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import useActiveSection from "@/lib/hooks/useActiveSection"
import { EDITS_SECTION_ID, navLinks, trackedSectionIds } from "@/lib/data/navigation"

const PANEL_ID = "site-menu"
const projectsLink = navLinks.find(({ id }) => id === "projects")
const contactLink = navLinks.find(({ id }) => id === "contact")
const menuLinks = navLinks.filter(({ isDirect }) => !isDirect)

// A direct link in the desktop header; the current section gets the accent and an underline.
function HeaderLink({ href, current, children }) {
  return (
    <Link href={href} aria-current={current || undefined} className="nav-link">
      {children}
    </Link>
  )
}

// Header. Desktop (768px+): logo left; Projects, Video Editing, Contact and Menu right, with every other section
// link and the resume in the dropdown under Menu (a disclosure, not a modal).
// Phones: logo + a small Resume button only; MobileTabBar handles navigation.
export default function Navbar({ resumeUrl, showVideoPage = false }) {
  const navRef = useRef(null)
  const buttonRef = useRef(null)
  const panelRef = useRef(null)
  const pathname = usePathname()
  const active = useActiveSection(trackedSectionIds, pathname === "/")
  const [isOpen, setIsOpen] = useState(false)
  const isVideoPage = pathname.startsWith("/video")
  const isInMenu = menuLinks.some(({ id }) => id === active && id !== "top")
  const currentIf = (id) => (active === id ? "location" : undefined)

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

        {/* Phones: only a small Resume button; the bottom tab bar is the navigation. */}
        {resumeUrl ? (
          <div className="md:hidden">
            <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary !min-h-10 !px-3 !py-1.5 text-[0.85rem]">
              Resume
            </a>
          </div>
        ) : null}

        <div className="hidden items-center gap-2 md:flex">
          <HeaderLink href={`/#${projectsLink.id}`} current={currentIf(projectsLink.id)}>{projectsLink.title}</HeaderLink>
          {showVideoPage ? (
            <HeaderLink href="/video" current={isVideoPage ? "page" : currentIf(EDITS_SECTION_ID)}>Video Editing</HeaderLink>
          ) : null}
          <HeaderLink href={`/#${contactLink.id}`} current={currentIf(contactLink.id)}>{contactLink.title}</HeaderLink>
          <button
            ref={buttonRef}
            type="button"
            onClick={toggleMenu}
            aria-expanded={isOpen}
            aria-controls={PANEL_ID}
            data-current={isInMenu || undefined}
            className="btn-secondary ml-2 data-[current]:border-accent"
          >
            Menu
          </button>
        </div>

        <div
          ref={panelRef}
          id={PANEL_ID}
          hidden={!isOpen}
          className="absolute inset-x-3 top-full mt-2 glass rounded-2xl border p-2 shadow-2xl shadow-black/50 md:left-auto md:right-[clamp(1.15rem,3vw,2.5rem)] md:w-64"
        >
          <ul>
            {menuLinks.map(({ id, title }) => (
              <li key={id}>
                <Link
                  href={`/#${id}`}
                  onClick={closeMenu}
                  aria-current={active === id ? "location" : undefined}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm text-text hover:bg-raised aria-[current=location]:bg-accent/10 aria-[current=location]:text-accent"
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
