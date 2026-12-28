"use client"

import { useState } from "react"
import { FaPlay } from "react-icons/fa6"

import LiteYouTube from "@/components/ui/LiteYouTube"
import Modal from "@/components/ui/Modal"

const MODAL_TITLE_ID = "intro-video-title"

// Small hero button that plays the intro video in the shared modal.
export default function IntroVideoButton({ youtubeId, thumbnail, name }) {
  const [isOpen, setIsOpen] = useState(false)
  const title = `Intro video: ${name}`

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className="btn-secondary text-sm">
        <FaPlay aria-hidden="true" className="text-xs text-accent" />
        Watch my intro
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} labelledBy={MODAL_TITLE_ID} className="!max-w-4xl">
        {/* Close comes before the player so it gets the focus on opening and Esc works. */}
        <div className="p-3 sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id={MODAL_TITLE_ID} className="font-semibold text-text">{title}</h2>
            <button type="button" onClick={() => setIsOpen(false)} className="btn-secondary">
              Close
            </button>
          </div>
          <LiteYouTube id={youtubeId} title={title} thumbnail={thumbnail} isAutoPlay />
        </div>
      </Modal>
    </>
  )
}
