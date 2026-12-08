"use client"

import { useEffect, useRef, useState } from "react"

const REVEAL_MARGIN = "0px 0px -10% 0px"

function isAlreadyVisible(element) {
  return element.getBoundingClientRect().top < window.innerHeight
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

// Fade-up when the block scrolls into view.
// The server HTML is always visible: only blocks below the fold are hidden, and only after hydration.
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...props }) {
  const ref = useRef(null)
  const [state, setState] = useState("static")

  useEffect(() => {
    const element = ref.current
    if (!element || prefersReducedMotion() || isAlreadyVisible(element)) return undefined

    setState("pending")
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setState("shown")
        observer.disconnect()
      },
      { rootMargin: REVEAL_MARGIN }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const stateClass = { static: "", pending: "reveal reveal-pending", shown: "reveal" }[state]
  const style = state === "static" ? undefined : { transitionDelay: `${delay}s` }

  return (
    <Tag ref={ref} className={`${stateClass} ${className}`.trim()} style={style} {...props}>
      {children}
    </Tag>
  )
}
