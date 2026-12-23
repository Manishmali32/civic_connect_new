import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ClipboardList, Clock, Hourglass } from 'lucide-react'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { PageLoader } from '../../components/ui/Spinner.jsx'
import { ChartCard, HorizontalBars, TrendChart } from '../../components/charts/charts.jsx'
import ComplaintFilters from '../../components/common/ComplaintFilters.jsx'
import ComplaintsMap from '../../components/map/ComplaintsMap.jsx'
import useAsync from '../../hooks/useAsync.js'
import { getDepartments, getMapPoints, getStats, listComplaints } from '../../services/adminService.js'
import { formatDate } from '../../utils/format.js'

const dayFmt = new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short' })

export default function AdminDashboardPage() {
  const [filters, setFilters] = useState({ category: '', status: '', departmentId: '' })
  const stats = useAsync(() => getStats(30), [])
  const departments = useAsync(getDepartments, [])
  const recent = useAsync(() => listComplaints({ ...filters, page: 0, size: 6 }), [filters])
  const points = useAsync(() => getMapPoints(filters), [filters])

  const trend = (stats.data?.overTime || []).map((d) => ({ label: dayFmt.format(new Date(`${d.date}T00:00:00`)), count: d.count }))
  const hasFilters = Object.values(filters).some(Boolean)

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Admin dashboard" subtitle="Live overview of all citizen complaints." actions={<Button to="/admin/complaints" variant="secondary">Manage complaints</Button>} />

      {stats.error && <Alert type="error" title="Could not load statistics" className="mb-4">{stats.error.message}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total complaints" value={stats.data?.total} icon={ClipboardList} tone="blue" />
        <StatCard label="Pending" value={stats.data?.pending} icon={Hourglass} tone="amber" hint="Submitted, not yet started" />
        <StatCard label="In progress" value={stats.data?.inProgress} icon={Clock} tone="slate" />
        <StatCard label="Resolved" value={stats.data?.resolved} icon={CheckCircle2} tone="green" />
      </div>

      {stats.loading && <PageLoader label="Loading charts…" />}
      {stats.data && (
        <div className="mt-6 grid gap-6 xl:grid-cols-3">
          <ChartCard className="xl:col-span-3" title="Complaints over time" subtitle="New complaints per day, last 30 days" rows={trend} columns={[{ key: 'label', label: 'Day' }, { key: 'count', label: 'Complaints' }]}>
            <TrendChart data={trend} />
          </ChartCard>
          <ChartCard className="xl:col-span-1" title="By category" rows={stats.data.byCategory} columns={[{ key: 'label', label: 'Category' }, { key: 'count', label: 'Complaints' }]}>
            <HorizontalBars data={stats.data.byCategory} ariaLabel="Bar chart of complaints per category" />
          </ChartCard>
          <ChartCard className="xl:col-span-2" title="By department" subtitle="Complaints per assigned department" rows={stats.data.byDepartment} columns={[{ key: 'label', label: 'Department' }, { key: 'count', label: 'Complaints' }]}>
            <HorizontalBars data={stats.data.byDepartment} ariaLabel="Bar chart of complaints per department" />
          </ChartCard>
        </div>
      )}

      <section className="mt-8" aria-labelledby="filters-heading">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h2 id="filters-heading" className="mr-auto text-lg font-semibold text-ink">Map and recent complaints</h2>
          <ComplaintFilters values={filters} onChange={setFilters} departments={departments.data || []} />
          {hasFilters && <Button variant="ghost" size="sm" onClick={() => setFilters({ category: '', status: '', departmentId: '' })}>Clear filters</Button>}
        </div>

        <div className="grid gap-6 xl:grid-cols-5">
          <div className="xl:col-span-3">
            {points.error ? <Alert type="error">{points.error.message}</Alert> : <ComplaintsMap points={points.data || []} />}
            {points.data && points.data.length === 0 && <p className="mt-2 text-sm text-ink-muted">No located complaints match these filters.</p>}
          </div>
          <Card className="xl:col-span-2">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h3 className="text-sm font-semibold text-ink">Recent complaints</h3>
              <Link to="/admin/complaints" className="text-xs font-semibold text-brand-700 hover:underline">View all</Link>
            </div>
            {recent.loading && <PageLoader label="Loading…" />}
            {recent.error && <div className="p-4"><Alert type="error">{recent.error.message}</Alert></div>}
            {recent.data && recent.data.content.length === 0 && <p className="p-6 text-center text-sm text-ink-muted">No complaints match these filters.</p>}
            <ul className="divide-y divide-line">
              {recent.data?.content.map((c) => (
                <li key={c.id}>
                  <Link to={`/admin/complaints/${c.id}`} className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-slate-50">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink">#{c.id} {c.title}</span>
                      <span className="block text-xs text-ink-muted">{c.categoryLabel} · {formatDate(c.createdAt)}</span>
                    </span>
                    <StatusBadge status={c.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>
    </div>
  )
}
