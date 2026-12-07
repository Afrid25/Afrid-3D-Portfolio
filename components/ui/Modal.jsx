"use client"

import { useEffect, useRef } from "react"

const SCROLL_LOCK_CLASS = "modal-open"

function lockScroll() {
  document.documentElement.classList.add(SCROLL_LOCK_CLASS)
}

function unlockScroll() {
  document.documentElement.classList.remove(SCROLL_LOCK_CLASS)
}

// Accessible modal on the native <dialog>: focus is trapped by the browser,
// Esc and a backdrop click close it, page scroll is locked, and focus returns
// to the element that opened it.
export default function Modal({ isOpen, onClose, label, labelledBy, className = "", children }) {
  const dialogRef = useRef(null)
  const returnFocusRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) {
      returnFocusRef.current = document.activeElement
      dialog.showModal()
      lockScroll()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  // If the modal unmounts while open, don't leave the page locked.
  useEffect(() => unlockScroll, [])

  // Fires for Esc, a backdrop click and programmatic close.
  const handleClose = () => {
    unlockScroll()
    returnFocusRef.current?.focus?.()
    returnFocusRef.current = null
    if (isOpen) onClose()
  }

  // A click whose target is the <dialog> itself landed on the backdrop, not the content.
  const handleClick = (event) => {
    if (event.target === dialogRef.current) dialogRef.current.close()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      onClose={handleClose}
      onClick={handleClick}
      className={`m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-5xl overflow-hidden rounded-2xl border border-border bg-surface p-0 text-text backdrop:bg-bg/90 ${className}`}
    >
      {isOpen ? children : null}
    </dialog>
  )
}
