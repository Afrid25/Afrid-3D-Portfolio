import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

import { ADMIN_ROLE, isAdminEmail } from "@/lib/admins"
import { auth } from "@/lib/auth"
import { connectMongo } from "@/lib/db"

export const ADMIN_LOGIN_PATH = "/admin/login"

// Read the session once per request.
export const getSession = cache(async () => {
  await connectMongo()
  return auth.api.getSession({ headers: await headers() })
})

// Full check, never trusting the proxy's cookie check alone: a valid session,
// the admin role, and the email still in the allowlist (removed admins lose access at once).
export const getAdmin = cache(async () => {
  const session = await getSession()
  if (!session || session.user.role !== ADMIN_ROLE) return null
  if (!(await isAdminEmail(session.user.email))) return null
  return session.user
})

// Admin pages and layouts.
export async function requireAdmin() {
  const admin = await getAdmin()
  if (!admin) redirect(ADMIN_LOGIN_PATH)
  return admin
}

// Admin API handlers: returns the admin, or a 401 Response to send back.
export async function requireAdminApi() {
  const admin = await getAdmin()
  if (admin) return { admin }
  return { response: Response.json({ error: "Unauthorized" }, { status: 401 }) }
}
