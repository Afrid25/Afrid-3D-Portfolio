"use client"

import { useState } from "react"

import YouTubeField from "@/components/admin/fields/YouTubeField"
import { fileSrcError, imageSrcError } from "@/lib/content/images"
import { parseYouTubeId } from "@/lib/content/youtube"

// Fields with `normalize` are cleaned up when the input loses focus (e.g. a pasted link becomes the ID).
const NORMALIZERS = { youtubeId: parseYouTubeId }

const inputClass =
  "w-full rounded-lg border border-border bg-raised px-3 py-2.5 text-base text-text placeholder:text-muted focus:border-accent aria-[invalid=true]:border-red-300"

function Label({ id, field }) {
  if (!field.label) return null
  return (
    <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-text">
      {field.label}
      {field.required ? <span className="text-accent"> *</span> : null}
    </label>
  )
}

function Help({ id, field, error }) {
  return (
    <>
      {field.help ? <p id={`${id}-help`} className="mt-1 text-xs text-muted">{field.help}</p> : null}
      {error ? <p id={`${id}-error`} className="mt-1 text-sm text-red-300">{error}</p> : null}
    </>
  )
}

// Live preview for image fields; shows an error if the URL doesn't load.
// A plain <img> on purpose: previews any URL the admin types, before it is saved.
function ImagePreview({ src }) {
  const [failedSrc, setFailedSrc] = useState("")
  const hint = imageSrcError(src)
  if (!src) return null
  if (hint) return <p className="mt-2 text-sm text-red-300">{hint}</p>
  if (failedSrc === src) return <p className="mt-2 text-sm text-red-300">This image failed to load. Check the link.</p>
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" onError={() => setFailedSrc(src)} className="mt-2 h-28 w-auto max-w-full rounded-lg border border-border bg-bg object-contain" />
  )
}

function describedBy(id, field, error) {
  return [field.help ? `${id}-help` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined
}

export default function FieldInput({ field, path, value, error, onChange, onBlur, onAutofill, values, optionsByName }) {
  const id = `field-${path.join("-")}`
  const handleBlur = () => {
    const normalized = field.normalize ? NORMALIZERS[field.normalize]?.(value) : null
    if (normalized && normalized !== value) onChange(normalized)
    onBlur?.()
  }
  const a11y = { id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy(id, field, error), onBlur: handleBlur }

  if (field.type === "checkbox") {
    return (
      <div>
        <label htmlFor={id} className="flex min-h-11 items-center gap-3 text-sm font-semibold text-text">
          <input type="checkbox" {...a11y} checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} className="h-5 w-5 accent-[rgb(var(--color-accent))]" />
          {field.label}
        </label>
        <Help id={id} field={field} error={error} />
      </div>
    )
  }

  let control
  if (field.type === "youtube") {
    control = <YouTubeField id={id} inputClass={inputClass} a11y={a11y} value={value} onChange={onChange} onAutofill={onAutofill} />
  } else if (field.type === "textarea") {
    control = <textarea {...a11y} rows={field.rows || 4} value={value ?? ""} onChange={(event) => onChange(event.target.value)} className={inputClass} />
  } else if (field.type === "list") {
    const text = Array.isArray(value) ? value.join("\n") : ""
    control = (
      <textarea
        {...a11y}
        rows={Math.max(3, (value?.length || 0) + 1)}
        value={text}
        onChange={(event) => onChange(event.target.value.split("\n").map((line) => line.trimStart()))}
        className={inputClass}
      />
    )
  } else if (field.type === "select") {
    const choices = field.options || optionsByName?.[field.optionsFrom] || []
    control = (
      <select {...a11y} value={value ?? ""} onChange={(event) => onChange(event.target.value)} className={inputClass}>
        {!choices.some((choice) => choice.value === value) ? <option value="">Choose…</option> : null}
        {choices.map((choice) => (
          <option key={choice.value} value={choice.value}>{choice.label}</option>
        ))}
      </select>
    )
  } else {
    const type = field.type === "url" || field.type === "date" ? field.type : "text"
    control = <input {...a11y} type={type} inputMode={type === "url" ? "url" : undefined} value={value ?? ""} onChange={(event) => onChange(event.target.value)} className={inputClass} />
  }

  const isImageFile = field.type === "file" && field.previewAsImageWhen && values?.[field.previewAsImageWhen.field] === field.previewAsImageWhen.value
  const fileHint = field.type === "file" && !isImageFile ? fileSrcError(value) : ""

  return (
    <div>
      <Label id={id} field={field} />
      {control}
      <Help id={id} field={field} error={error || fileHint} />
      {field.type === "image" || isImageFile ? <ImagePreview src={String(value || "").trim()} /> : null}
      {field.type === "file" && !isImageFile && value && !fileHint ? (
        <a href={value} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center text-sm text-accent hover:text-accent-hover">
          Open file
        </a>
      ) : null}
    </div>
  )
}
