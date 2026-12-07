import { requireAdminApi } from "@/lib/auth-guard"
import { getCollection } from "@/lib/content/collections"
import { isValidId } from "@/lib/content/repo"
import { issuesToErrors } from "@/lib/content/schemas"

const MAX_BODY_BYTES = 100_000
const MUTATING_METHODS = ["POST", "PUT", "PATCH", "DELETE"]

export const json = (body, status = 200) => Response.json(body, { status })
export const validationError = (issues) => json({ error: "Please fix the highlighted fields.", errors: issuesToErrors(issues) }, 400)
export const duplicateError = (field) => json({ error: `Another item already uses this ${field}.`, errors: { [field]: "Must be unique." } }, 409)

// Writes must come from this site's own pages (on top of SameSite cookies).
function isSameOrigin(request) {
  const origin = request.headers.get("origin")
  if (!origin) return false
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host")
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

export async function readJson(request) {
  const raw = await request.text()
  if (raw.length > MAX_BODY_BYTES) return { error: json({ error: "Request body is too large." }, 413) }
  try {
    const body = JSON.parse(raw || "{}")
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("not an object")
    return { body }
  } catch {
    return { error: json({ error: "Send a JSON object." }, 400) }
  }
}

// Wraps every admin content handler: admin session (401), same-origin writes (403),
// known collection + valid id (404), and a generic 500 that leaks nothing.
export function adminHandler(handler) {
  return async (request, context) => {
    const { admin, response } = await requireAdminApi()
    if (response) return response
    if (MUTATING_METHODS.includes(request.method) && !isSameOrigin(request)) {
      return json({ error: "Cross-site request blocked." }, 403)
    }

    const params = (await context?.params) || {}
    if (params.collection !== undefined && !getCollection(params.collection)) return json({ error: "Unknown collection." }, 404)
    if (params.id !== undefined && !isValidId(params.id)) return json({ error: "Not found." }, 404)

    try {
      return await handler({ request, params, admin })
    } catch (error) {
      console.error("Admin content API error:", error instanceof Error ? error.message : error)
      return json({ error: "Something went wrong. Please try again." }, 500)
    }
  }
}
