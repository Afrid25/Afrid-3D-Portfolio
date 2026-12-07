"use client"

import { useState } from "react"

import { adminRequest } from "@/lib/admin-api"
import { parseYouTubeId } from "@/lib/content/youtube"

// Paste a link/embed/ID → stored as the ID, YouTube thumbnail preview,
// and the title (plus 9:16 for /shorts/ links) suggested via oEmbed.
export default function YouTubeField({ id, inputClass, a11y, value, onChange, onAutofill }) {
  const [status, setStatus] = useState({ state: "idle", message: "" })
  const videoId = parseYouTubeId(value)

  const lookup = async (raw) => {
    const parsed = parseYouTubeId(raw)
    if (!parsed) return
    if (parsed !== raw) onChange(parsed)
    setStatus({ state: "loading", message: "Fetching the title from YouTube…" })
    const result = await adminRequest("GET", `/api/admin/oembed?url=${encodeURIComponent(raw)}`)
    if (!result.ok || result.data.error) {
      setStatus({ state: "error", message: result.data.error || "Couldn’t fetch the title. Enter it yourself." })
      return
    }
    onAutofill?.({ title: result.data.title, ratio: result.data.isShort ? "9:16" : undefined })
    setStatus({ state: "done", message: result.data.author ? `Found “${result.data.title}” by ${result.data.author}.` : "" })
  }

  const handleBlur = () => {
    lookup(String(value || "").trim())
    a11y.onBlur?.()
  }

  return (
    <>
      <input
        {...a11y}
        type="text"
        inputMode="url"
        placeholder="https://youtu.be/… or https://www.youtube.com/shorts/…"
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        onBlur={handleBlur}
        className={inputClass}
      />
      {status.message ? (
        <p id={`${id}-status`} role="status" className={`mt-1 text-sm ${status.state === "error" ? "text-red-300" : "text-muted"}`}>
          {status.message}
        </p>
      ) : null}
      {videoId ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`} alt="" className="mt-2 aspect-video h-28 w-auto rounded-lg border border-border bg-bg object-cover" />
      ) : null}
    </>
  )
}
