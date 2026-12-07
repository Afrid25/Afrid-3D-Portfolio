import { requireAdminApi } from "@/lib/auth-guard"

// Example admin API: every admin handler starts with requireAdminApi().
export async function GET() {
  const { admin, response } = await requireAdminApi()
  if (response) return response
  return Response.json({ email: admin.email, name: admin.name, role: admin.role })
}
