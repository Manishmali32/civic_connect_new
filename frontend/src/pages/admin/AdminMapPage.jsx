import { useState } from 'react'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import ComplaintFilters from '../../components/common/ComplaintFilters.jsx'
import ComplaintsMap from '../../components/map/ComplaintsMap.jsx'
import useAsync from '../../hooks/useAsync.js'
import { getDepartments, getMapPoints } from '../../services/adminService.js'

const EMPTY = { category: '', status: '', departmentId: '' }

export default function AdminMapPage() {
  const [filters, setFilters] = useState(EMPTY)
  const departments = useAsync(getDepartments, [])
  const points = useAsync(() => getMapPoints(filters), [filters])

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Complaint map" subtitle={points.data ? `${points.data.length} located complaint${points.data.length === 1 ? '' : 's'}` : 'Where complaints are being reported.'} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <ComplaintFilters values={filters} onChange={setFilters} departments={departments.data || []} />
        {Object.values(filters).some(Boolean) && <Button variant="ghost" size="sm" onClick={() => setFilters(EMPTY)}>Clear filters</Button>}
      </div>
      {points.error ? <Alert type="error">{points.error.message}</Alert> : <ComplaintsMap points={points.data || []} className="h-[70vh] min-h-[22rem]" />}
    </div>
  )
}
