"use client"

import ContentForm from "@/components/admin/ContentForm"
import { useToast } from "@/components/admin/Toaster"
import { adminRequest } from "@/lib/admin-api"
import { SETTINGS_FORM } from "@/lib/content/fields"
import { settingsSchema } from "@/lib/content/schemas"

export default function SettingsForm({ initialSettings }) {
  const notify = useToast()

  const handleSave = async (values) => {
    const result = await adminRequest("PUT", "/api/admin/settings", values)
    if (!result.ok) {
      notify(result.data.error || "Could not save settings.", "error")
      return { errors: result.data.errors || {} }
    }
    notify("Settings saved. The site updates on the next visit.")
    return { ok: true }
  }

  return (
    <>
      <h1 className="text-2xl font-semibold">Settings</h1>
      <p className="mt-1 text-sm text-muted">Profile, homepage cards, social links and SEO.</p>
      <div className="mt-6 max-w-3xl">
        <ContentForm sections={SETTINGS_FORM.sections} initialValues={initialSettings} schema={settingsSchema} submitLabel="Save settings" onSubmit={handleSave} />
      </div>
    </>
  )
}
