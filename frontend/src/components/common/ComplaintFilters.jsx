import { FilterSelect } from '../ui/Form.jsx'
import { CATEGORY_LABELS, STATUS_META, STATUS_ORDER } from '../../utils/status.js'

const categories = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }))
const statuses = STATUS_ORDER.map((s) => ({ value: s, label: STATUS_META[s].label }))

/** Category / status / department selects. `values` = { category, status, departmentId }. */
export default function ComplaintFilters({ values, onChange, departments = [] }) {
  const set = (field) => (e) => onChange({ ...values, [field]: e.target.value })
  return (
    <>
      <FilterSelect label="Filter by category" placeholder="All categories" options={categories} value={values.category} onChange={set('category')} />
      <FilterSelect label="Filter by status" placeholder="All statuses" options={statuses} value={values.status} onChange={set('status')} />
      <FilterSelect
        label="Filter by department"
        placeholder="All departments"
        options={departments.map((d) => ({ value: String(d.id), label: d.name }))}
        value={values.departmentId}
        onChange={set('departmentId')}
      />
    </>
  )
}
