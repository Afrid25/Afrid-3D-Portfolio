"use client"

import { useEffect, useMemo, useState } from "react"
import { FaPlus, FaTrash } from "react-icons/fa6"

import FieldInput from "@/components/admin/fields/FieldInput"
import { issuesToErrors } from "@/lib/content/schemas"
import { slugify } from "@/lib/content/fields"

const UNSAVED_MESSAGE = "You have unsaved changes. Leave without saving?"

// Immutable set at a path like ["socials", "github"] or ["capabilities", 0, "title"].
function setIn(object, [key, ...rest], value) {
  const copy = Array.isArray(object) ? [...object] : { ...object }
  copy[key] = rest.length ? setIn(object?.[key] ?? (typeof rest[0] === "number" ? [] : {}), rest, value) : value
  return copy
}

function getIn(object, path) {
  return path.reduce((current, key) => current?.[key], object)
}

// Drop blank lines from "one per line" lists before saving.
function normalize(value) {
  if (Array.isArray(value)) {
    return value.filter((item) => !(typeof item === "string" && item.trim() === "")).map(normalize)
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, normalize(item)]))
  }
  return typeof value === "string" ? value.trim() : value
}

function allFields(fields, sections) {
  return fields || sections.flatMap((section) => section.fields)
}

// Warn before closing the tab or following a link while there are unsaved changes.
function useUnsavedWarning(isDirty) {
  useEffect(() => {
    if (!isDirty) return undefined
    const handleBeforeUnload = (event) => {
      event.preventDefault()
      event.returnValue = ""
    }
    const handleClick = (event) => {
      const link = event.target.closest?.("a[href]")
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return
      if (!window.confirm(UNSAVED_MESSAGE)) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    document.addEventListener("click", handleClick, true)
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload)
      document.removeEventListener("click", handleClick, true)
    }
  }, [isDirty])
}

function ObjectListField({ field, path, value, renderField, onChange }) {
  const rows = Array.isArray(value) ? value : []
  const emptyRow = Object.fromEntries(field.fields.map((sub) => [sub.name, ""]))

  return (
    <fieldset className="rounded-2xl border border-border p-4">
      <legend className="px-1 text-sm font-semibold text-text">{field.label}</legend>
      {field.help ? <p className="mb-3 text-xs text-muted">{field.help}</p> : null}
      <div className="space-y-4">
        {rows.map((row, index) => (
          <div key={index} className="rounded-lg border border-border bg-raised/40 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-muted">
                {field.itemLabel} {index + 1}
              </span>
              <button
                type="button"
                onClick={() => onChange(path, rows.filter((_, i) => i !== index))}
                aria-label={`Remove ${field.itemLabel} ${index + 1}`}
                className="btn-secondary w-11 !px-0"
              >
                <FaTrash aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-3">{field.fields.map((sub) => renderField(sub, [...path, index, sub.name]))}</div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange(path, [...rows, emptyRow])} className="btn-secondary mt-3">
        <FaPlus aria-hidden="true" /> Add {field.itemLabel.toLowerCase()}
      </button>
    </fieldset>
  )
}

export default function ContentForm({ fields, sections, initialValues, schema, extraValues, onSubmit, onCancel, submitLabel, isNew, optionsByName }) {
  const [values, setValues] = useState(initialValues)
  const [savedValues, setSavedValues] = useState(initialValues)
  const [touched, setTouched] = useState({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [serverErrors, setServerErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  const [isSlugManual, setIsSlugManual] = useState(!isNew)

  const isDirty = JSON.stringify(values) !== JSON.stringify(savedValues)
  useUnsavedWarning(isDirty)

  const clientErrors = useMemo(() => {
    const parsed = schema.safeParse({ ...normalize(values), ...extraValues })
    return parsed.success ? {} : issuesToErrors(parsed.error)
  }, [values, schema, extraValues])

  const slugTargets = allFields(fields, sections).filter((field) => field.slugFrom)

  const change = (path, value) => {
    const key = path.join(".")
    setServerErrors((current) => ({ ...current, [key]: undefined }))
    setValues((current) => {
      let next = setIn(current, path, value)
      for (const target of slugTargets) {
        if (path.length === 1 && path[0] === target.slugFrom && !isSlugManual) next = setIn(next, [target.name], slugify(value))
      }
      return next
    })
    if (slugTargets.some((target) => target.name === key)) setIsSlugManual(true)
  }

  // Suggestions from a field (e.g. the YouTube title): fill a field only if it is still empty,
  // except values marked as defaults the admin hasn't changed (ratio).
  const autofill = (patch) => {
    setValues((current) => {
      let next = current
      for (const [key, suggestion] of Object.entries(patch)) {
        if (suggestion === undefined || suggestion === "") continue
        const isEmpty = current[key] === "" || current[key] === undefined
        const isDefaultRatio = key === "ratio" && current[key] === "16:9"
        if (isEmpty || isDefaultRatio) next = setIn(next, [key], suggestion)
      }
      return next
    })
  }

  const errorFor = (key) => serverErrors[key] || ((hasSubmitted || touched[key]) && clientErrors[key]) || ""

  const renderField = (field, path) => {
    if (field.type === "group") {
      return <div key={path.join(".")} className="space-y-4">{field.fields.map((sub) => renderField(sub, [...path, sub.name]))}</div>
    }
    if (field.type === "objectList") {
      return <ObjectListField key={path.join(".")} field={field} path={path} value={getIn(values, path)} renderField={renderField} onChange={change} />
    }
    const key = path.join(".")
    return (
      <FieldInput
        key={key}
        field={field}
        path={path}
        value={getIn(values, path)}
        values={values}
        error={errorFor(key)}
        optionsByName={optionsByName}
        onChange={(value) => change(path, value)}
        onAutofill={autofill}
        onBlur={() => setTouched((current) => ({ ...current, [key]: true }))}
      />
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setHasSubmitted(true)
    if (Object.keys(clientErrors).length) {
      document.querySelector("[aria-invalid=true]")?.focus()
      return
    }
    setIsSaving(true)
    const payload = normalize(values)
    const result = await onSubmit(payload)
    setIsSaving(false)
    if (result?.errors) {
      setServerErrors(result.errors)
      return
    }
    if (result?.ok) {
      setValues(payload)
      setSavedValues(payload)
    }
  }

  const handleCancel = () => {
    if (isDirty && !window.confirm(UNSAVED_MESSAGE)) return
    onCancel?.()
  }

  const errorCount = Object.keys(clientErrors).length
  const formFields = fields ? <div className="space-y-5">{fields.map((field) => renderField(field, [field.name]))}</div> : null
  const formSections = sections
    ? sections.map((section) => (
        <section key={section.title} className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold">{section.title}</h2>
          <div className="space-y-5">{section.fields.map((field) => renderField(field, [field.name]))}</div>
        </section>
      ))
    : null

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {formFields || <div className="space-y-6">{formSections}</div>}

      {hasSubmitted && errorCount ? (
        <p role="alert" className="text-sm text-red-300">
          Please fix {errorCount === 1 ? "the highlighted field" : `the ${errorCount} highlighted fields`}.
        </p>
      ) : null}

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-border bg-bg/95 px-4 py-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <button type="submit" disabled={isSaving} className="btn-primary">
          {isSaving ? "Saving…" : submitLabel}
        </button>
        {onCancel ? (
          <button type="button" onClick={handleCancel} className="btn-secondary">
            Cancel
          </button>
        ) : null}
        {isDirty ? <span className="text-sm text-muted">Unsaved changes</span> : null}
      </div>
    </form>
  )
}
