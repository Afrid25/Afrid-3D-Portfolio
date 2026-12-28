"use client"

import { useEffect, useRef, useState } from "react"

const PLAYER_ORIGIN = "https://www.youtube-nocookie.com"
const PLAYING = 1
const HANDSHAKE_INTERVAL_MS = 250
// YouTube shows its title and pause button for about 3s when playback starts.
const PLAYER_CHROME_MS = 3200

function previewUrl(id) {
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    controls: "0",
    loop: "1",
    playlist: id,
    playsinline: "1",
    rel: "0",
    disablekb: "1",
    enablejsapi: "1",
    origin: window.location.origin,
  })
  return `${PLAYER_ORIGIN}/embed/${id}?${params}`
}

function playerStateOf(data) {
  try {
    return JSON.parse(data)?.info?.playerState
  } catch {
    // Not one of the player's JSON messages.
    return undefined
  }
}

// Silent, decorative YouTube preview laid over a thumbnail. It stays invisible until the player
// reports that it is really playing and its start-up controls are gone, so a slow or blocked video just leaves the thumbnail.
// Browser only: render it after an interaction or an effect, never from the server.
export default function MutedPreview({ youtubeId }) {
  const frameRef = useRef(null)
  const [isShown, setIsShown] = useState(false)

  useEffect(() => {
    const frame = frameRef.current
    const player = frame.contentWindow
    let handshake
    let reveal
    // YouTube only reports its state to a page that says it is listening; repeat until it answers.
    const startHandshake = () => {
      clearInterval(handshake)
      handshake = setInterval(() => {
        player.postMessage(JSON.stringify({ event: "listening", id: youtubeId, channel: "widget" }), PLAYER_ORIGIN)
      }, HANDSHAKE_INTERVAL_MS)
    }
    const handleMessage = (event) => {
      if (event.source !== player || event.origin !== PLAYER_ORIGIN) return
      clearInterval(handshake)
      if (playerStateOf(event.data) === PLAYING && !reveal) reveal = setTimeout(() => setIsShown(true), PLAYER_CHROME_MS)
    }
    frame.addEventListener("load", startHandshake)
    window.addEventListener("message", handleMessage)
    return () => {
      clearInterval(handshake)
      clearTimeout(reveal)
      frame.removeEventListener("load", startHandshake)
      window.removeEventListener("message", handleMessage)
    }
  }, [youtubeId])

  return (
    <iframe
      ref={frameRef}
      src={previewUrl(youtubeId)}
      title="Muted preview"
      aria-hidden="true"
      tabIndex={-1}
      allow="autoplay; encrypted-media"
      referrerPolicy="strict-origin-when-cross-origin"
      className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${isShown ? "opacity-100" : "opacity-0"}`}
    />
  )
}
