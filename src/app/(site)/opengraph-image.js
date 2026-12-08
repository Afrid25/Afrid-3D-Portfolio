import { renderShareImage, SHARE_IMAGE_SIZE, SHARE_IMAGE_TYPE } from "@/lib/shareImage"

// Share card for / (and any page without its own). Built from settings at build
// time and rebuilt when settings change.
export const alt = "Portfolio share card with name, role and photo"
export const size = SHARE_IMAGE_SIZE
export const contentType = SHARE_IMAGE_TYPE

export default function Image() {
  return renderShareImage({ eyebrow: "Portfolio" })
}
