import { renderShareImage, SHARE_ACCENTS, SHARE_IMAGE_SIZE, SHARE_IMAGE_TYPE } from "@/lib/shareImage"

export const alt = "Video editing share card with name, role and photo"
export const size = SHARE_IMAGE_SIZE
export const contentType = SHARE_IMAGE_TYPE

export default function Image() {
  return renderShareImage({ eyebrow: "Video editing", accent: SHARE_ACCENTS.video })
}
