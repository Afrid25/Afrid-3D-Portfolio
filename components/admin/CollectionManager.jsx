"use client"

import { useState } from "react"
import { FaArrowDown, FaArrowUp, FaPen, FaPlus, FaTrash } from "react-icons/fa6"

import ContentForm from "@/components/admin/ContentForm"
import { useToast } from "@/components/admin/Toaster"
import Modal from "@/components/ui/Modal"
import { adminRequest } from "@/lib/admin-api"
import { getCollection } from "@/lib/content/collections"
import { COLLECTION_FORMS } from "@/lib/content/fields"

const iconButton = "btn-secondary w-11 !px-0 disabled:opacity-40"

function apiUrl(collection, id = "", suffix = "") {
  return `/api/admin/content/${collection}${id ? `/${id}` : ""}${suffix}`
}

// Form values = the editable fields only (no id, order or timestamps).
function toFormValues(item, empty) {
  return Object.fromEntries(Object.keys(empty).map((key) => [key, item?.[key] ?? empty[key]]))
}

function PublishToggle({ item, onToggle, isBusy }) {
  return (
    <button
      type="button"
      onClick={() => onToggle(item)}
      disabled={isBusy}
      aria-pressed={item.published}
      className={`inline-flex min-h-11 items-center rounded-full border px-3 text-xs font-semibold ${
        item.published ? "border-accent/40 bg-accent/10 text-accent" : "border-border bg-raised text-muted"
      }`}
    >
      {item.published ? "Published" : "Draft"}
    </button>
  )
}

function RowActions({ item, index, count, singular, onMove, onEdit, onDelete, isBusy }) {
  const title = item.title || item.name
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" className={iconButton} disabled={isBusy || index === 0} onClick={() => onMove(item, "up")} aria-label={`Move ${title} up`}>
        <FaArrowUp aria-hidden="true" />
      </button>
      <button type="button" className={iconButton} disabled={isBusy || index === count - 1} onClick={() => onMove(item, "down")} aria-label={`Move ${title} down`}>
        <FaArrowDown aria-hidden="true" />
      </button>
      <button type="button" className={iconButton} onClick={() => onEdit(item)} aria-label={`Edit ${title}`}>
        <FaPen aria-hidden="true" />
      </button>
      <button type="button" className={iconButton} disabled={isBusy} onClick={() => onDelete(item)} aria-label={`Delete ${title}`}>
        <FaTrash aria-hidden="true" />
      </button>
    </div>
  )
}

export default function CollectionManager({ collection, initialItems, optionsByName }) {
  const config = getCollection(collection)
  const form = COLLECTION_FORMS[collection]
  const notify = useToast()
  const [items, setItems] = useState(initialItems)
  const [editing, setEditing] = useState(null) // null = list, {} = new, item = edit
  const [pendingDelete, setPendingDelete] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const titleOf = (item) => item[form.titleField]

  const replaceItem = (updated) => setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)))

  const handleSave = async (values) => {
    const isNew = !editing.id
    const result = await adminRequest(isNew ? "POST" : "PATCH", apiUrl(collection, editing.id), values)
    if (!result.ok) {
      notify(result.data.error || "Could not save.", "error")
      return { errors: result.data.errors || {} }
    }
    if (isNew) setItems((current) => [...current, result.data.item])
    else replaceItem(result.data.item)
    notify(`Saved “${titleOf(result.data.item)}”.`)
    setEditing(null)
    return { ok: true }
  }

  const handleMove = async (item, direction) => {
    setBusyId(item.id)
    const result = await adminRequest("POST", apiUrl(collection, item.id, "/move"), { direction })
    setBusyId(null)
    if (!result.ok) return notify(result.data.error || "Could not reorder.", "error")
    setItems((current) => {
      const index = current.findIndex((entry) => entry.id === item.id)
      const swapWith = direction === "up" ? index - 1 : index + 1
      if (swapWith < 0 || swapWith >= current.length) return current
      const next = [...current]
      ;[next[index], next[swapWith]] = [next[swapWith], next[index]]
      return next
    })
  }

  const handleTogglePublished = async (item) => {
    setBusyId(item.id)
    const result = await adminRequest("PATCH", apiUrl(collection, item.id), { published: !item.published })
    setBusyId(null)
    if (!result.ok) return notify(result.data.error || "Could not update.", "error")
    replaceItem(result.data.item)
    notify(result.data.item.published ? `Published “${titleOf(item)}”.` : `“${titleOf(item)}” is now a draft.`)
  }

  const handleDelete = async () => {
    const item = pendingDelete
    setPendingDelete(null)
    setBusyId(item.id)
    const result = await adminRequest("DELETE", apiUrl(collection, item.id))
    setBusyId(null)
    if (!result.ok) return notify(result.data.error || "Could not delete.", "error")
    setItems((current) => current.filter((entry) => entry.id !== item.id))
    notify(`Deleted “${titleOf(item)}”.`)
  }

  if (editing) {
    const isNew = !editing.id
    return (
      <>
        <h1 className="text-2xl font-semibold">{isNew ? `New ${config.singular}` : `Edit “${titleOf(editing)}”`}</h1>
        <div className="mt-6 max-w-3xl">
          <ContentForm
            key={editing.id || "new"}
            fields={form.fields}
            initialValues={toFormValues(editing, form.empty)}
            schema={config.schema}
            extraValues={{ order: editing.order ?? 0 }}
            isNew={isNew}
            optionsByName={optionsByName}
            submitLabel={isNew ? `Create ${config.singular}` : "Save changes"}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
          />
        </div>
      </>
    )
  }

  const actionProps = (item, index) => ({
    item, index, count: items.length, singular: config.singular, isBusy: busyId === item.id,
    onMove: handleMove, onEdit: setEditing, onDelete: setPendingDelete,
  })

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{config.label}</h1>
          <p className="mt-1 text-sm text-muted">
            {items.length} {items.length === 1 ? config.singular : `${config.singular}s`}. Use the arrows to change the order on the site.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setEditing({})}>
          <FaPlus aria-hidden="true" /> Add {config.singular}
        </button>
      </div>

      {items.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-8 text-muted">
          Nothing here yet. {collection === "testimonials" ? "The section stays hidden on the site until you publish one." : ""}
        </p>
      ) : null}

      {/* Mobile: cards */}
      <ul className="mt-6 space-y-3 md:hidden">
        {items.map((item, index) => (
          <li key={item.id} className="rounded-2xl border border-border bg-surface p-4">
            <p className="font-semibold text-text">{titleOf(item)}</p>
            <p className="mt-1 text-sm text-muted">
              {form.columns.map((column) => (column.format ? column.format(item[column.key]) : item[column.key])).filter(Boolean).join(" · ")}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              {config.hasPublished ? <PublishToggle item={item} onToggle={handleTogglePublished} isBusy={busyId === item.id} /> : <span />}
              <RowActions {...actionProps(item, index)} />
            </div>
          </li>
        ))}
      </ul>

      {/* Desktop: table */}
      {items.length ? (
        <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-border md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">{form.titleField === "name" ? "Name" : "Title"}</th>
                {form.columns.map((column) => (
                  <th key={column.key} scope="col" className="px-4 py-3 font-semibold">{column.label}</th>
                ))}
                {config.hasPublished ? <th scope="col" className="px-4 py-3 font-semibold">Visibility</th> : null}
                <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.id} className="border-t border-border">
                  <td className="px-4 py-2 font-semibold text-text">{titleOf(item)}</td>
                  {form.columns.map((column) => (
                    <td key={column.key} className="px-4 py-2 text-muted">{column.format ? column.format(item[column.key]) : item[column.key]}</td>
                  ))}
                  {config.hasPublished ? (
                    <td className="px-4 py-2">
                      <PublishToggle item={item} onToggle={handleTogglePublished} isBusy={busyId === item.id} />
                    </td>
                  ) : null}
                  <td className="px-4 py-2">
                    <div className="flex justify-end">
                      <RowActions {...actionProps(item, index)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <Modal isOpen={Boolean(pendingDelete)} onClose={() => setPendingDelete(null)} labelledBy="delete-title" className="!max-w-md">
        {pendingDelete ? (
          <div className="p-6">
            <h2 id="delete-title" className="text-lg font-semibold">Delete “{titleOf(pendingDelete)}”?</h2>
            <p className="mt-2 text-sm text-muted">This removes it from the site right away and can’t be undone.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={handleDelete} className="btn-primary !bg-red-300 !text-bg hover:!bg-red-200">
                Delete
              </button>
              <button type="button" onClick={() => setPendingDelete(null)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  )
}
