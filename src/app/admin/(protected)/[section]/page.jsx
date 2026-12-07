import Link from "next/link"
import { notFound } from "next/navigation"

import CollectionManager from "@/components/admin/CollectionManager"
import SettingsForm from "@/components/admin/SettingsForm"
import { requireAdmin } from "@/lib/auth-guard"
import { getCollection } from "@/lib/content/collections"
import { getSettingsDoc, listItems } from "@/lib/content/repo"
import { ADMIN_SECTIONS } from "@/lib/data/admin"

function findSection(slug) {
  return ADMIN_SECTIONS.find((section) => section.slug === slug)
}

export async function generateMetadata({ params }) {
  const { section } = await params
  return { title: findSection(section)?.title || "Not found" }
}

function categoryOptions(settings) {
  return (settings?.certificateCategories || []).map((category) => ({ value: category.id, label: category.title }))
}

// One route for every admin section: collections get the list/editor,
// settings gets the settings form, anything else is a placeholder.
export default async function AdminSectionPage({ params }) {
  await requireAdmin()
  const { section: slug } = await params
  const section = findSection(slug)
  if (!section) notFound()

  if (getCollection(slug)) {
    const [items, settings] = await Promise.all([listItems(slug), slug === "certificates" ? getSettingsDoc() : null])
    return <CollectionManager collection={slug} initialItems={items} optionsByName={{ certificateCategories: categoryOptions(settings) }} />
  }

  if (slug === "settings") {
    const settings = await getSettingsDoc()
    if (!settings) {
      return <p className="text-muted">No settings yet. Run <code>npm run seed</code> first.</p>
    }
    return <SettingsForm initialSettings={settings} />
  }

  return (
    <>
      <p className="eyebrow">{section.title}</p>
      <h1 className="mt-3 text-3xl font-semibold">{section.title}</h1>
      <p className="mt-2 text-muted">{section.description}</p>
      <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-8 text-muted">
        Coming soon. This editor hasn’t been built yet.
      </div>
      <Link href="/admin" className="btn-secondary mt-6">
        Back to dashboard
      </Link>
    </>
  )
}
