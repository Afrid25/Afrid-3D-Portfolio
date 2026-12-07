import { adminHandler, json, readJson, validationError } from "@/lib/content/api"
import { SETTINGS_TAG } from "@/lib/content/collections"
import { getSettingsDoc, saveSettings } from "@/lib/content/repo"
import { revalidateContent } from "@/lib/content/revalidate"

export const GET = adminHandler(async () => json({ settings: await getSettingsDoc() }))

export const PUT = adminHandler(async ({ request }) => {
  const { body, error } = await readJson(request)
  if (error) return error
  const result = await saveSettings(body)
  if (result.issues) return validationError(result.issues)
  revalidateContent(SETTINGS_TAG)
  return json({ settings: result.settings })
})
