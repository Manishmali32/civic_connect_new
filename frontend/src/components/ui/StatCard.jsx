import Card from './Card.jsx'

const TONES = {
  blue: 'bg-brand-50 text-brand-700',
  amber: 'bg-amber-50 text-amber-700',
  green: 'bg-emerald-50 text-emerald-700',
  slate: 'bg-slate-100 text-slate-700',
}

export default function StatCard({ label, value, icon: Icon, tone = 'blue', hint }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      {Icon && (
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${TONES[tone]}`}>
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink-muted">{label}</p>
        <p className="text-2xl font-bold tabular-nums text-ink">{value ?? '—'}</p>
        {hint && <p className="text-xs text-ink-muted">{hint}</p>}
      </div>
    </Card>
  )
}
