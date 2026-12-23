import { useEffect, useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { validateImageFile } from '../../utils/validators.js'

/** Drag-and-drop / click image picker with a preview before submission. */
export default function ImageUploader({ file, onChange, error }) {
  const inputRef = useRef(null)
  const [localError, setLocalError] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)
  const urlRef = useRef(null)

  // Object URLs are created/revoked in event handlers (not in an effect) and on unmount.
  function showPreview(next) {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    urlRef.current = next ? URL.createObjectURL(next) : null
    setPreviewUrl(urlRef.current)
  }

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    },
    [],
  )

  function accept(candidate) {
    if (!candidate) return
    const problem = validateImageFile(candidate)
    setLocalError(problem)
    if (!problem) {
      showPreview(candidate)
      onChange(candidate)
    }
    else if (inputRef.current) inputRef.current.value = ''
  }

  function clear() {
    setLocalError(null)
    showPreview(null)
    onChange(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const shownError = localError || error

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink">
        Photo <span className="font-normal text-ink-muted">(optional, max 5MB)</span>
      </p>
      {previewUrl ? (
        <div className="relative overflow-hidden rounded-xl border border-line bg-slate-50">
          <img src={previewUrl} alt="Selected complaint photo preview" className="max-h-72 w-full object-contain" />
          <button
            type="button"
            onClick={clear}
            className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-ink shadow hover:bg-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" /> Remove
          </button>
          <p className="border-t border-line bg-white px-3 py-1.5 text-xs text-ink-muted">
            {file.name} · {(file.size / 1024).toFixed(0)} KB
          </p>
        </div>
      ) : (
        <label
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            accept(e.dataTransfer.files?.[0])
          }}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
            dragging ? 'border-brand-500 bg-brand-50' : 'border-line bg-white hover:border-brand-300 hover:bg-brand-50/40'
          }`}
        >
          <ImagePlus className="h-8 w-8 text-brand-600" aria-hidden="true" />
          <span className="text-sm font-medium text-ink">Click to upload or drag a photo here</span>
          <span className="text-xs text-ink-muted">JPG, PNG, GIF or WebP</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="sr-only"
            aria-label="Upload complaint photo"
            onChange={(e) => accept(e.target.files?.[0])}
          />
        </label>
      )}
      {shownError && (
        <p className="mt-1 text-xs font-medium text-red-600" role="alert">
          {shownError}
        </p>
      )}
    </div>
  )
}
