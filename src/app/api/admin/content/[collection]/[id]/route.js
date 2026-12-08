import { adminHandler, duplicateError, json, readJson, validationError } from "@/lib/content/api"
import { getCollection } from "@/lib/content/collections"
import { deleteItem, updateItem } from "@/lib/content/repo"
import { revalidateContent } from "@/lib/content/revalidate"

// Update (full form save or a partial change such as { published: false }).
export const PATCH = adminHandler(async ({ request, params }) => {
  const { body, error } = await readJson(request)
  if (error) return error
  const result = await updateItem(params.collection, params.id, body)
  if (result.notFound) return json({ error: "Not found." }, 404)
  if (result.issues) return validationError(result.issues)
  if (result.duplicate) return duplicateError(result.duplicate)
  revalidateContent(getCollection(params.collection).tag)
  return json({ item: result.item })
})

export const DELETE = adminHandler(async ({ params }) => {
  const deleted = await deleteItem(params.collection, params.id)
  if (!deleted) return json({ error: "Not found." }, 404)
  revalidateContent(getCollection(params.collection).tag)
  return json({ ok: true })
})
