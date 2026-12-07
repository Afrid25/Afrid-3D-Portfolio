import { adminHandler, json, readJson } from "@/lib/content/api"
import { getCollection } from "@/lib/content/collections"
import { moveItem } from "@/lib/content/repo"
import { revalidateContent } from "@/lib/content/revalidate"

// Body: { "direction": "up" | "down" }
export const POST = adminHandler(async ({ request, params }) => {
  const { body, error } = await readJson(request)
  if (error) return error
  if (!["up", "down"].includes(body.direction)) return json({ error: "direction must be up or down." }, 400)
  const result = await moveItem(params.collection, params.id, body.direction)
  if (result.notFound) return json({ error: "Not found." }, 404)
  revalidateContent(getCollection(params.collection).tag)
  return json({ item: result.item })
})
