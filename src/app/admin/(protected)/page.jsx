import Link from "next/link"

import { requireAdmin } from "@/lib/auth-guard"
import { ADMIN_SECTIONS } from "@/lib/data/admin"

export const metadata = { title: "Dashboard" }

export default async function AdminDashboardPage() {
  const admin = await requireAdmin()
  const firstName = (admin.name || "").split(" ")[0] || "there"

  return (
    <>
      <p className="eyebrow">Dashboard</p>
      <h1 className="mt-3 text-3xl font-semibold">Welcome back, {firstName}.</h1>
      <p className="mt-2 text-muted">Choose what to manage. These sections are placeholders for now.</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {ADMIN_SECTIONS.map((section) => (
          <li key={section.slug}>
            <Link
              href={`/admin/${section.slug}`}
              className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 hover:border-accent"
            >
              <span className="text-lg font-semibold text-text">{section.title}</span>
              <span className="mt-2 text-sm text-muted">{section.description}</span>
              <span className="mt-4 text-sm font-semibold text-accent">Open</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
