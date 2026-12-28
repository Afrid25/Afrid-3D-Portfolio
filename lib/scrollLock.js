// Stops the page behind a modal from scrolling. The width of the removed scrollbar is kept
// as --scrollbar-gap (see globals.css), so the page does not shift sideways.

const SCROLL_LOCK_CLASS = "modal-open"
const SCROLLBAR_GAP = "--scrollbar-gap"

export function lockScroll() {
  const root = document.documentElement
  if (root.classList.contains(SCROLL_LOCK_CLASS)) return
  root.style.setProperty(SCROLLBAR_GAP, `${window.innerWidth - root.clientWidth}px`)
  root.classList.add(SCROLL_LOCK_CLASS)
}

export function unlockScroll() {
  const root = document.documentElement
  root.classList.remove(SCROLL_LOCK_CLASS)
  root.style.removeProperty(SCROLLBAR_GAP)
}
