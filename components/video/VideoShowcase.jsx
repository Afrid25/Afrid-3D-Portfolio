"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { FaPlay } from "react-icons/fa6"

import MutedPreview from "@/components/video/MutedPreview"
import VideoModal from "@/components/video/VideoModal"
import YouTubeThumbnail from "@/components/ui/YouTubeThumbnail"

// Same condition as the pinned layout in globals.css (.edit-stack), plus motion being welcome.
const PREVIEW_QUERY = "(min-width: 768px) and (min-height: 480px) and (prefers-reduced-motion: no-preference)"
// The panel lying across this thin line, 30% down the screen, is the one in front.
const FRONT_LINE_MARGIN = "-30% 0px -69% 0px"
const REST_MS = 700
const NONE = -1

// Shorts crop YouTube's 16:9 thumbnail into 9:16, which renders it ~3.2× wider than the box.
const SIZES = {
  video: "(max-width: 767px) 84vw, 1072px",
  short: "(max-width: 767px) 38vw, 340px",
  shortYoutube: "(max-width: 767px) 120vw, 1088px",
}

function subscribeToPreviewQuery(onChange) {
  const query = window.matchMedia(PREVIEW_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function isPreviewAllowed() {
  return window.matchMedia(PREVIEW_QUERY).matches && !navigator.connection?.saveData
}

// Pinned panels cover each other, so a panel reached backwards with the keyboard could have the
// focus while hidden. Scroll to the point where that panel is in front.
function bringToFront(event) {
  if (!event.currentTarget.matches(":focus-visible")) return
  const slot = event.currentTarget.closest("li")
  const { position, top } = getComputedStyle(slot)
  if (position !== "sticky") return
  const list = slot.parentElement
  const slotsBefore = [...list.children].indexOf(slot)
  const listTop = list.getBoundingClientRect().top + window.scrollY
  window.scrollTo({ top: listTop + slotsBefore * slot.offsetHeight - parseFloat(top) })
}

function EditPanel({ video, index, total, isPreviewing, onPlay }) {
  const isShort = video.ratio === "9:16"
  const count = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`

  return (
    <li className="edit-slot" style={{ "--i": index }}>
      <article className={`edit-panel ${isShort ? "edit-panel-short" : ""}`}>
        <div className="edit-media">
          <YouTubeThumbnail
            id={video.youtubeId}
            src={video.thumbnail}
            sizes={isShort ? SIZES.short : SIZES.video}
            youtubeSizes={isShort ? SIZES.shortYoutube : undefined}
          />
          {isPreviewing ? <MutedPreview youtubeId={video.youtubeId} /> : null}
        </div>
        <div className="edit-caption">
          <div className="min-w-0">
            <p className="font-mono text-xs">
              {count}
              {video.category ? ` · ${video.category}` : ""}
            </p>
            <h3 className="edit-title">{video.title}</h3>
            {video.description ? <p className="edit-description">{video.description}</p> : null}
          </div>
          <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-on-accent">
            <FaPlay className="translate-x-px" />
          </span>
        </div>
        <button
          type="button"
          onClick={() => onPlay(video)}
          onFocus={bringToFront}
          aria-label={`Play ${video.title}`}
          aria-haspopup="dialog"
          className="absolute inset-0 z-10 rounded-2xl -outline-offset-4"
        />
      </article>
    </li>
  )
}

// Desktop: panels pin under the navbar and cover each other (CSS only, .edit-stack in globals.css);
// the one in front plays silently after a short rest. Phones: a swipe row, nothing plays by itself.
export default function VideoShowcase({ videos }) {
  const listRef = useRef(null)
  const [restingIndex, setRestingIndex] = useState(NONE)
  const [playing, setPlaying] = useState(null)
  const canPreview = useSyncExternalStore(subscribeToPreviewQuery, isPreviewAllowed, () => false)

  useEffect(() => {
    if (!canPreview) return undefined
    const slots = [...listRef.current.children]
    const slotsOnLine = new Set()
    let front = NONE
    let restTimer

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => (isIntersecting ? slotsOnLine.add(target) : slotsOnLine.delete(target)))
        // Later panels lie on top of earlier ones.
        const nextFront = slots.findLastIndex((slot) => slotsOnLine.has(slot))
        if (nextFront === front) return
        front = nextFront
        clearTimeout(restTimer)
        setRestingIndex(NONE)
        if (front !== NONE) restTimer = setTimeout(() => setRestingIndex(front), REST_MS)
      },
      { rootMargin: FRONT_LINE_MARGIN }
    )
    slots.forEach((slot) => observer.observe(slot))
    return () => {
      clearTimeout(restTimer)
      observer.disconnect()
    }
  }, [canPreview, videos])

  return (
    <>
      <ol ref={listRef} className="edit-stack mt-8" style={{ "--n": videos.length }}>
        {videos.map((video, index) => (
          <EditPanel
            key={video.id}
            video={video}
            index={index}
            total={videos.length}
            isPreviewing={canPreview && !playing && restingIndex === index}
            onPlay={setPlaying}
          />
        ))}
      </ol>
      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </>
  )
}
