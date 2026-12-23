import { useMemo, useState } from 'react'
import { ClipboardList, PlusCircle, Search } from 'lucide-react'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { PageLoader } from '../../components/ui/Spinner.jsx'
import ComplaintCard from '../../components/common/ComplaintCard.jsx'
import useAsync from '../../hooks/useAsync.js'
import { listComplaints } from '../../services/citizenService.js'
import { STATUS_META, STATUS_ORDER } from '../../utils/status.js'

export default function MyComplaintsPage() {
  const { data, error, loading, reload } = useAsync(listComplaints, [])
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (data || []).filter(
      (c) =>
        (!status || c.status === status) &&
        (!q || c.title.toLowerCase().includes(q) || c.categoryLabel.toLowerCase().includes(q) || String(c.id) === q),
    )
  }, [data, status, query])

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="My complaints"
        subtitle="Every complaint you have registered."
        actions={<Button to="/citizen/complaints/new"><PlusCircle className="h-4 w-4" aria-hidden="true" /> New complaint</Button>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[14rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, category or ID"
            aria-label="Search complaints"
            className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
          {[['', 'All'], ...STATUS_ORDER.map((s) => [s, STATUS_META[s].label])].map(([value, label]) => (
            <button
              key={value || 'all'}
              type="button"
              onClick={() => setStatus(value)}
              aria-pressed={status === value}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                status === value ? 'bg-brand-600 text-white' : 'bg-white text-ink-muted ring-1 ring-line hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading && <PageLoader label="Loading complaints…" />}
      {error && (
        <Alert type="error" title="Could not load complaints">
          {error.message} <button type="button" onClick={reload} className="font-semibold underline">Try again</button>
        </Alert>
      )}
      {data && filtered.length === 0 && (
        <Card>
          <EmptyState icon={ClipboardList} title={data.length ? 'No complaints match your filters' : 'No complaints yet'}>
            {data.length ? 'Try a different search or status.' : 'When you report an issue it will show up here.'}
          </EmptyState>
        </Card>
      )}
      <div className="space-y-3">
        {filtered.map((c) => (
          <ComplaintCard key={c.id} complaint={c} to={`/citizen/complaints/${c.id}`} />
        ))}
      </div>
    </div>
  )
}
