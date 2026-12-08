import AdminShell from "@/components/admin/AdminShell"
import { requireAdmin } from "@/lib/auth-guard"

// Server-side guard for every page under /admin (except /admin/login).
// Pages call requireAdmin() too, because layouts don't re-run on client navigation.
export default async function ProtectedAdminLayout({ children }) {
  const admin = await requireAdmin()
  return <AdminShell admin={{ name: admin.name, email: admin.email, image: admin.image }}>{children}</AdminShell>
}
