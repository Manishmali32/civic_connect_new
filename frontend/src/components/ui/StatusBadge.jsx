import { STATUS_META } from '../../utils/status.js'

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status]
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        meta ? meta.badge : 'bg-slate-100 text-slate-700 ring-slate-200'
      }`}
    >
      {meta ? meta.label : status}
    </span>
  )
}
