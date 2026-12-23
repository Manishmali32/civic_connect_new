import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Search } from 'lucide-react'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Pagination from '../../components/ui/Pagination.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { PageLoader } from '../../components/ui/Spinner.jsx'
import ComplaintFilters from '../../components/common/ComplaintFilters.jsx'
import CategoryIcon from '../../components/common/CategoryIcon.jsx'
import useAsync from '../../hooks/useAsync.js'
import { getDepartments, listComplaints } from '../../services/adminService.js'
import { formatDate } from '../../utils/format.js'

const PAGE_SIZE = 10
const EMPTY = { category: '', status: '', departmentId: '' }

export default function AdminComplaintsPage() {
  const [filters, setFilters] = useState(EMPTY)
  const [keywordInput, setKeywordInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(0)
  const departments = useAsync(getDepartments, [])
  const { data, error, loading, reload } = useAsync(
    () => listComplaints({ ...filters, keyword, page, size: PAGE_SIZE }),
    [filters, keyword, page],
  )

  const applyFilters = (next) => { setFilters(next); setPage(0) }
  const search = (e) => { e.preventDefault(); setKeyword(keywordInput.trim()); setPage(0) }
  const clear = () => { setFilters(EMPTY); setKeywordInput(''); setKeyword(''); setPage(0) }
  const active = keyword || Object.values(filters).some(Boolean)

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Complaint management" subtitle="Search, filter and manage every complaint." />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <form onSubmit={search} className="flex min-w-[16rem] flex-1 gap-2" role="search">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              placeholder="Search title or description"
              aria-label="Search complaints"
              className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>
        <ComplaintFilters values={filters} onChange={applyFilters} departments={departments.data || []} />
        {active && <Button variant="ghost" size="sm" onClick={clear}>Clear</Button>}
      </div>

      {error && (
        <Alert type="error" title="Could not load complaints">
          {error.message} <button type="button" onClick={reload} className="font-semibold underline">Try again</button>
        </Alert>
      )}

      <Card className="overflow-hidden">
        {loading && !data && <PageLoader label="Loading complaints…" />}
        {data && data.content.length === 0 && (
          <EmptyState icon={ClipboardList} title="No complaints found">{active ? 'Try changing or clearing your filters.' : 'New complaints will appear here.'}</EmptyState>
        )}
        {data && data.content.length > 0 && (
          <div className={`overflow-x-auto ${loading ? 'opacity-60' : ''}`}>
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead className="border-b border-line bg-slate-50 text-xs uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">Complaint</th>
                  <th className="px-4 py-3 font-semibold">Citizen</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Submitted</th>
                  <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.content.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium tabular-nums text-ink-muted">#{c.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-brand-50">
                          {c.imageUrl ? <img src={c.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center text-brand-600"><CategoryIcon category={c.category} /></div>}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[16rem] truncate font-semibold text-ink">{c.title}</p>
                          <p className="text-xs text-ink-muted">{c.categoryLabel}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-ink">{c.reporter?.fullName}</p>
                      <p className="text-xs text-ink-muted">{c.reporter?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-ink">{c.department ? c.department.name : <span className="text-ink-muted">Unassigned</span>}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="whitespace-nowrap px-4 py-3 text-ink-muted">{formatDate(c.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/admin/complaints/${c.id}`} className="font-semibold text-brand-700 hover:underline">Manage</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && <Pagination page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} size={PAGE_SIZE} onChange={setPage} />}
      </Card>
    </div>
  )
}
