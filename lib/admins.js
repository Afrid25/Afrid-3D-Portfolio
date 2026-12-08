import { ADMINS_COLLECTION } from "@/lib/db-config"
import { connectMongo, db } from "@/lib/db"

export const ADMIN_ROLE = "admin"

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase()
}

// The "admins" collection ({ email, createdAt }) is the allowlist.
// Managed only with scripts/admin.mjs (npm run admin:add / admin:remove / admin:list).
export async function isAdminEmail(email) {
  const normalized = normalizeEmail(email)
  if (!normalized) return false
  await connectMongo()
  const admin = await db.collection(ADMINS_COLLECTION).findOne({ email: normalized }, { projection: { _id: 1 } })
  return Boolean(admin)
}
