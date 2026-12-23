import { Building2, Calendar, Hash, MapPin, Tag } from 'lucide-react'
import Card from '../ui/Card.jsx'
import StatusBadge from '../ui/StatusBadge.jsx'
import StatusTimeline from './StatusTimeline.jsx'
import StaticLocationMap from '../map/StaticLocationMap.jsx'
import { formatDate } from '../../utils/format.js'

function Row({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-3 py-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">{label}</dt>
        <dd className="mt-0.5 break-words text-sm text-ink">{children}</dd>
      </div>
    </div>
  )
}

/** Shared by the citizen tracking page and the admin detail page. `children` renders extra cards (admin controls). */
export default function ComplaintDetailView({ complaint, children }) {
  const hasPoint = complaint.latitude != null && complaint.longitude != null
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card className="overflow-hidden">
          {complaint.imageUrl ? (
            <img src={complaint.imageUrl} alt={`Photo for complaint: ${complaint.title}`} className="max-h-96 w-full bg-slate-100 object-contain" />
          ) : (
            <div className="grid h-40 place-items-center bg-brand-50 text-sm text-brand-700">No photo was attached</div>
          )}
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2 className="text-xl font-bold text-ink">{complaint.title}</h2>
              <StatusBadge status={complaint.status} />
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">{complaint.description}</p>
            <dl className="mt-4 divide-y divide-line border-t border-line">
              <Row icon={Hash} label="Complaint ID">#{complaint.id}</Row>
              <Row icon={Tag} label="Category">{complaint.categoryLabel}</Row>
              <Row icon={Calendar} label="Submitted">{formatDate(complaint.createdAt)}</Row>
              <Row icon={Building2} label="Department assigned">
                {complaint.department ? complaint.department.name : <span className="text-ink-muted">Awaiting assignment</span>}
              </Row>
              <Row icon={MapPin} label="Location">
                {complaint.locationAddress || 'No address provided'}
                {hasPoint && (
                  <span className="block text-xs text-ink-muted">
                    {complaint.latitude.toFixed(6)}, {complaint.longitude.toFixed(6)}
                  </span>
                )}
              </Row>
            </dl>
          </div>
        </Card>
        {hasPoint && (
          <Card className="p-4">
            <h3 className="mb-3 text-sm font-semibold text-ink">Location on map</h3>
            <StaticLocationMap latitude={complaint.latitude} longitude={complaint.longitude} />
          </Card>
        )}
      </div>

      <div className="space-y-6">
        <Card className="p-5 sm:p-6">
          <h3 className="mb-5 text-sm font-semibold text-ink">Status timeline</h3>
          <StatusTimeline status={complaint.status} history={complaint.history || []} />
        </Card>
        {children}
      </div>
    </div>
  )
}
