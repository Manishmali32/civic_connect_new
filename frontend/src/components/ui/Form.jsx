import { useId } from 'react'

const inputCls = (error) =>
  `block w-full rounded-lg border bg-white px-3 py-2 text-sm text-ink shadow-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:bg-slate-50 disabled:text-slate-500 ${
    error ? 'border-red-400' : 'border-line'
  }`

function Field({ label, error, hint, optional, id, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {optional && <span className="ml-1 font-normal text-ink-muted">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function TextField({ label, error, hint, optional, className = '', ...props }) {
  const id = useId()
  return (
    <Field label={label} error={error} hint={hint} optional={optional} id={id}>
      <input
        id={id}
        className={`${inputCls(error)} ${className}`}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
    </Field>
  )
}

export function TextArea({ label, error, hint, optional, rows = 5, ...props }) {
  const id = useId()
  return (
    <Field label={label} error={error} hint={hint} optional={optional} id={id}>
      <textarea
        id={id}
        rows={rows}
        className={inputCls(error)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
    </Field>
  )
}

/** options: [{ value, label }] */
export function SelectField({ label, error, hint, optional, options, placeholder, ...props }) {
  const id = useId()
  return (
    <Field label={label} error={error} hint={hint} optional={optional} id={id}>
      <select
        id={id}
        className={inputCls(error)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  )
}

/** Compact select used in filter bars (no label wrapper). */
export function FilterSelect({ label, options, placeholder, ...props }) {
  return (
    <select
      aria-label={label}
      className="h-10 min-w-[9rem] rounded-lg border border-line bg-white px-3 text-sm text-ink shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
      {...props}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
