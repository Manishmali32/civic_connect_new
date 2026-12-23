/**
 * The real backend workflow (ComplaintStatus enum): SUBMITTED -> IN_PROGRESS -> RESOLVED.
 * Keep these keys identical to the enum names the API returns.
 */
export const STATUS_ORDER = ['SUBMITTED', 'IN_PROGRESS', 'RESOLVED']

export const STATUS_META = {
  SUBMITTED: { label: 'Submitted', badge: 'bg-amber-50 text-amber-800 ring-amber-200' },
  IN_PROGRESS: { label: 'In Progress', badge: 'bg-brand-50 text-brand-800 ring-brand-200' },
  RESOLVED: { label: 'Resolved', badge: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
}

/** Mirrors the ComplaintCategory enum (key -> display name). */
export const CATEGORY_LABELS = {
  ROAD_DAMAGE: 'Road Damage',
  DRAINAGE: 'Drainage',
  GARBAGE: 'Garbage',
  WATER_LEAKAGE: 'Water Leakage',
  STREET_LIGHT: 'Street Light',
  TRAFFIC_SIGNAL: 'Traffic Signal',
  OTHERS: 'Others',
}
