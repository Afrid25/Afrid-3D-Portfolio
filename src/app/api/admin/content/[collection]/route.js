import { adminHandler, duplicateError, json, readJson, validationError } from "@/lib/content/api"
import { getCollection } from "@/lib/content/collections"
import { createItem, listItems } from "@/lib/content/repo"
import { revalidateContent } from "@/lib/content/revalidate"

// List every item (published or not) for the admin.
export const GET = adminHandler(async ({ params }) => json({ items: await listItems(params.collection) }))

// Create an item; it goes to the end of the list.
export const POST = adminHandler(async ({ request, params }) => {
  const { body, error } = await readJson(request)
  if (error) return error
  const result = await createItem(params.collection, body)
  if (result.issues) return validationError(result.issues)
  if (result.duplicate) return duplicateError(result.duplicate)
  revalidateContent(getCollection(params.collection).tag)
  return json({ item: result.item }, 201)
})
