import { Link } from 'react-router-dom'
import { Calendar, MapPin } from 'lucide-react'
import StatusBadge from '../ui/StatusBadge.jsx'
import CategoryIcon from './CategoryIcon.jsx'
import { formatDate } from '../../utils/format.js'

/** Compact complaint summary used in the citizen dashboard, list and history. */
export default function ComplaintCard({ complaint, to }) {
  return (
    <Link
      to={to}
      className="group flex gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm transition hover:border-brand-300 hover:shadow-md"
    >
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-brand-50">
        {complaint.imageUrl ? (
          <img src={complaint.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-brand-600">
            <CategoryIcon category={complaint.category} className="h-8 w-8" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="truncate font-semibold text-ink group-hover:text-brand-700">{complaint.title}</h3>
          <StatusBadge status={complaint.status} />
        </div>
        <p className="mt-0.5 text-sm text-ink-muted">
          #{complaint.id} · {complaint.categoryLabel}
        </p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDate(complaint.createdAt)}
          </span>
          {complaint.locationAddress && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{complaint.locationAddress}</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
