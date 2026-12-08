"use client"

import Image from "next/image"
import { useState } from "react"
import { FaYoutube } from "react-icons/fa6"

function thumbnailUrl(id) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

// YouTube's own thumbnail; if it fails to load (removed or private video,
// network error) a neutral placeholder is shown instead of a broken image.
// The parent must be `relative` with a fixed aspect ratio.
export default function YouTubeThumbnail({ id, sizes }) {
  const [hasFailed, setHasFailed] = useState(false)

  if (hasFailed) {
    return (
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-raised text-4xl text-border">
        <FaYoutube />
      </span>
    )
  }

  return <Image src={thumbnailUrl(id)} alt="" fill sizes={sizes} className="object-cover" onError={() => setHasFailed(true)} />
}
