import { revalidateTag } from "next/cache"

// expire: 0 → the next request rebuilds the page with fresh data instead of
// serving the stale version once more (route handlers can't use updateTag).
export function revalidateContent(tag) {
  revalidateTag(tag, { expire: 0 })
}
