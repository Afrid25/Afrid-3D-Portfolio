"use client"

import { useEffect, useState } from "react"

const ACTIVE_OFFSET_PX = 130

// The section whose top has scrolled past the header is the active one.
function findActiveSection(ids) {
  const current = ids
    .map((id) => document.getElementById(id))
    .filter(Boolean)
    .filter((element) => element.getBoundingClientRect().top <= ACTIVE_OFFSET_PX)
    .sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)[0]
  return current?.id || ids[0]
}

// Scroll-spy for in-page sections. Returns null when disabled (e.g. on another route).
export default function useActiveSection(ids, isEnabled = true) {
  const [active, setActive] = useState(ids[0])
  const idsKey = ids.join(",")

  useEffect(() => {
    if (!isEnabled) return undefined
    const sectionIds = idsKey.split(",")
    const update = () => setActive(findActiveSection(sectionIds))
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [idsKey, isEnabled])

  return isEnabled ? active : null
}
