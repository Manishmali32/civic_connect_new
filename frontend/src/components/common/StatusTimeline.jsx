import { Check } from 'lucide-react'
import { STATUS_META, STATUS_ORDER } from '../../utils/status.js'
import { formatDateTime } from '../../utils/format.js'

/**
 * Vertical timeline of the real workflow (Submitted -> In Progress -> Resolved).
 * `history` is the dated list from the API; steps without a date are still upcoming.
 */
export default function StatusTimeline({ status, history = [] }) {
  const currentIndex = STATUS_ORDER.indexOf(status)
  const dateFor = (key) => {
    const entries = history.filter((h) => h.status === key)
    return entries.length ? entries[entries.length - 1].changedAt : null
  }

  return (
    <ol className="relative space-y-6" aria-label="Complaint status timeline">
      {STATUS_ORDER.map((key, index) => {
        const reached = index <= currentIndex
        const current = index === currentIndex
        const when = dateFor(key)
        return (
          <li key={key} className="relative flex gap-4" aria-current={current ? 'step' : undefined}>
            {index < STATUS_ORDER.length - 1 && (
              <span
                className={`absolute left-[15px] top-8 h-[calc(100%-0.5rem)] w-0.5 ${
                  index < currentIndex ? 'bg-brand-500' : 'bg-line'
                }`}
                aria-hidden="true"
              />
            )}
            <span
              className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 ${
                reached ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-slate-300'
              } ${current ? 'ring-4 ring-brand-100' : ''}`}
            >
              {reached ? <Check className="h-4 w-4" aria-hidden="true" /> : <span className="h-2 w-2 rounded-full bg-current" />}
            </span>
            <div className="pt-0.5">
              <p className={`text-sm font-semibold ${reached ? 'text-ink' : 'text-slate-400'}`}>
                {STATUS_META[key].label}
                {current && <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">Current</span>}
              </p>
              <p className="text-xs text-ink-muted">{when ? formatDateTime(when) : reached ? '' : 'Pending'}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
