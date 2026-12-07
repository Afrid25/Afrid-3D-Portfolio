import { redirect } from "next/navigation"

import GoogleSignInButton from "@/components/admin/GoogleSignInButton"
import { getAdmin } from "@/lib/auth-guard"

export const metadata = { title: "Sign in" }

// Better Auth sends errors back as ?error=CODE (e.g. when the email is not an admin).
function errorMessage(code) {
  if (!code) return ""
  if (/forbidden|not.?allowed|unable.?to.?create/i.test(code)) return "This Google account is not allowed to access the admin area."
  return "Sign-in failed. Please try again."
}

export default async function AdminLoginPage({ searchParams }) {
  const admin = await getAdmin()
  if (admin) redirect("/admin")

  const { error } = await searchParams
  const message = errorMessage(error)

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-8">
        <p className="eyebrow">Admin</p>
        <h1 className="mt-3 text-2xl font-semibold">Sign in to the dashboard</h1>
        <p className="mt-2 text-sm text-muted">Only allowlisted Google accounts can sign in.</p>
        {message ? (
          <p role="alert" className="mt-4 rounded-lg border border-red-300/40 bg-red-300/10 p-3 text-sm text-red-300">
            {message}
          </p>
        ) : null}
        <div className="mt-6">
          <GoogleSignInButton />
        </div>
      </div>
    </main>
  )
}
