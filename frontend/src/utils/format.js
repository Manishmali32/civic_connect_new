const dateFmt = new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short', year: 'numeric' })
const dateTimeFmt = new Intl.DateTimeFormat(undefined, {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** Backend sends ISO local date-times without a zone, e.g. 2026-12-13T12:30:00. */
function toDate(value) {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export const formatDate = (v) => (toDate(v) ? dateFmt.format(toDate(v)) : '—')
export const formatDateTime = (v) => (toDate(v) ? dateTimeFmt.format(toDate(v)) : '—')
export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || '?'

export const homePathFor = (user) => (user?.role === 'ADMIN' ? '/admin/dashboard' : '/citizen/dashboard')
