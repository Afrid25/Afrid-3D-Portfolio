"use client"

import { FaArrowUpRightFromSquare } from "react-icons/fa6"

import Modal from "@/components/ui/Modal"
import YouTubeThumbnail from "@/components/ui/YouTubeThumbnail"

const MODAL_TITLE_ID = "video-modal-title"
// Player widths; Shorts also get a YouTube size (16:9 cropped into 9:16 ≈ 3.2× the box width).
const SIZES = {
  video: "(max-width: 767px) 100vw, 896px",
  short: "384px",
  shortYoutube: "1280px",
}

function embedUrl(id) {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`
}

function watchUrl(video) {
  return video.ratio === "9:16" ? `https://www.youtube.com/shorts/${video.youtubeId}` : `https://www.youtube.com/watch?v=${video.youtubeId}`
}

// Plays one video with sound. Used by the /video gallery and the home page showcase.
// `video` is the video to play, or null while closed.
export default function VideoModal({ video, onClose }) {
  const isShort = video?.ratio === "9:16"

  return (
    <Modal isOpen={Boolean(video)} onClose={onClose} labelledBy={MODAL_TITLE_ID} className={isShort ? "!max-w-sm" : "!max-w-4xl"}>
      {video ? (
        // Close comes before the player, so it gets the focus on opening: Esc does not work from inside the YouTube iframe.
        <div className="flex max-h-[calc(92dvh-2px)] flex-col">
          <div className="flex shrink-0 items-center justify-between gap-3 p-3 sm:px-5">
            <h2 id={MODAL_TITLE_ID} className="min-w-0 text-lg font-semibold leading-snug tracking-normal text-text">{video.title}</h2>
            <button type="button" onClick={onClose} className="btn-secondary shrink-0">
              Close
            </button>
          </div>
          <div className="min-h-0 overflow-y-auto">
            <div className={`relative w-full bg-bg ${isShort ? "aspect-[9/16] max-h-[70dvh]" : "aspect-video"}`}>
              <YouTubeThumbnail
                id={video.youtubeId}
                src={video.thumbnail}
                sizes={isShort ? SIZES.short : SIZES.video}
                youtubeSizes={isShort ? SIZES.shortYoutube : undefined}
              />
              <iframe
                src={embedUrl(video.youtubeId)}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            </div>
            <div className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
              {video.description ? <p className="min-w-0 text-sm text-muted">{video.description}</p> : null}
              <a href={watchUrl(video)} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                Watch on YouTube <FaArrowUpRightFromSquare aria-hidden="true" className="text-xs" />
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
