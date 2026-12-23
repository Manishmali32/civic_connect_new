import { History } from 'lucide-react'
import Alert from '../../components/ui/Alert.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { PageLoader } from '../../components/ui/Spinner.jsx'
import ComplaintCard from '../../components/common/ComplaintCard.jsx'
import useAsync from '../../hooks/useAsync.js'
import { listComplaints } from '../../services/citizenService.js'

const monthFmt = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' })

export default function HistoryPage() {
  const { data, error, loading } = useAsync(listComplaints, [])

  // Newest first, grouped by the month the complaint was submitted.
  const groups = []
  for (const c of data || []) {
    const label = monthFmt.format(new Date(c.createdAt))
    const last = groups[groups.length - 1]
    if (last && last.label === label) last.items.push(c)
    else groups.push({ label, items: [c] })
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Complaint history" subtitle="All complaints you have ever registered, by month." />
      {loading && <PageLoader label="Loading history…" />}
      {error && <Alert type="error">{error.message}</Alert>}
      {data && data.length === 0 && (
        <Card><EmptyState icon={History} title="Nothing here yet">Your complaint history will appear after you register your first complaint.</EmptyState></Card>
      )}
      <div className="space-y-8">
        {groups.map((g) => (
          <section key={g.label} aria-label={g.label}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-muted">{g.label}</h2>
            <div className="space-y-3">{g.items.map((c) => <ComplaintCard key={c.id} complaint={c} to={`/citizen/complaints/${c.id}`} />)}</div>
          </section>
        ))}
      </div>
    </div>
  )
}
