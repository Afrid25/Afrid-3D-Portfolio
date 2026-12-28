"use client"

import { useState } from "react"
import { FaPlay } from "react-icons/fa6"

import YouTubeThumbnail from "@/components/ui/YouTubeThumbnail"
import VideoModal from "@/components/video/VideoModal"

const ALL = "All"
// Card widths; Shorts also get YouTube sizes (16:9 cropped into 9:16 ≈ 3.2× the box width).
const SIZES = {
  video: "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 380px",
  short: "(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 240px",
  shortYoutube: "(max-width: 639px) 142vw, (max-width: 1023px) 105vw, 760px",
}

function categoriesOf(videos) {
  return [...new Set(videos.map((video) => video.category).filter(Boolean))]
}

function VideoCard({ video, onPlay }) {
  const isShort = video.ratio === "9:16"
  return (
    <li>
      <button
        type="button"
        onClick={() => onPlay(video)}
        aria-label={`Play ${video.title}`}
        className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-surface text-left hover:border-video"
      >
        <span className={`relative block w-full shrink-0 ${isShort ? "aspect-[9/16]" : "aspect-video"} bg-raised`}>
          <YouTubeThumbnail
            id={video.youtubeId}
            src={video.thumbnail}
            sizes={isShort ? SIZES.short : SIZES.video}
            youtubeSizes={isShort ? SIZES.shortYoutube : undefined}
          />
          <span className="absolute inset-0 grid place-items-center bg-bg/20">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-video text-lg text-on-accent">
              <FaPlay aria-hidden="true" className="translate-x-0.5" />
            </span>
          </span>
        </span>
        <span className="block p-4">
          {video.category ? <span className="text-xs font-semibold font-mono uppercase tracking-[0.12em] text-video">{video.category}</span> : null}
          <span className="mt-1 line-clamp-2 min-h-[2lh] font-semibold text-text">{video.title}</span>
          {video.description && !isShort ? <span className="mt-1 line-clamp-2 text-sm text-muted">{video.description}</span> : null}
        </span>
      </button>
    </li>
  )
}

function VideoGrid({ title, videos, isShort, onPlay }) {
  if (!videos.length) return null
  return (
    <section className="mt-10" aria-label={title}>
      <h2 className="text-sm font-semibold font-mono uppercase tracking-[0.12em] text-muted">{title}</h2>
      <ul className={`mt-4 grid gap-4 ${isShort ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}>
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} onPlay={onPlay} />
        ))}
      </ul>
    </section>
  )
}

export default function VideoGallery({ videos }) {
  const [category, setCategory] = useState(ALL)
  const [playing, setPlaying] = useState(null)

  const categories = categoriesOf(videos)
  const visible = category === ALL ? videos : videos.filter((video) => video.category === category)

  return (
    <>
      {categories.length > 1 ? (
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {[ALL, ...categories].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setCategory(name)}
              aria-pressed={category === name}
              className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${
                category === name ? "border-video bg-video text-on-accent" : "border-border bg-raised text-muted hover:text-text"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      ) : null}

      <VideoGrid title="Videos" videos={visible.filter((video) => video.ratio !== "9:16")} onPlay={setPlaying} />
      <VideoGrid title="Shorts" videos={visible.filter((video) => video.ratio === "9:16")} isShort onPlay={setPlaying} />

      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </>
  )
}
