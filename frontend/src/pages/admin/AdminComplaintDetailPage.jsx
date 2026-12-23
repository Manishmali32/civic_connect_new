import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Mail, Trash2, User } from 'lucide-react'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { SelectField } from '../../components/ui/Form.jsx'
import { PageLoader } from '../../components/ui/Spinner.jsx'
import ComplaintDetailView from '../../components/common/ComplaintDetailView.jsx'
import useAsync from '../../hooks/useAsync.js'
import useToast from '../../hooks/useToast.js'
import { assignDepartment, deleteComplaint, getComplaint, getDepartments, updateStatus } from '../../services/adminService.js'
import { STATUS_META, STATUS_ORDER } from '../../utils/status.js'

const STATUS_OPTIONS = STATUS_ORDER.map((s) => ({ value: s, label: STATUS_META[s].label }))

function ManageCard({ complaint, departments, onChanged }) {
  const toast = useToast()
  // Local edits; reset whenever the server copy changes (keyed by the parent).
  const [status, setStatus] = useState(complaint.status)
  const [departmentId, setDepartmentId] = useState(complaint.department ? String(complaint.department.id) : '')
  const [savingStatus, setSavingStatus] = useState(false)
  const [savingDept, setSavingDept] = useState(false)

  async function saveStatus() {
    setSavingStatus(true)
    try {
      await updateStatus(complaint.id, status)
      toast.success(`Status updated to ${STATUS_META[status].label}.`)
      onChanged()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSavingStatus(false)
    }
  }

  async function saveDepartment() {
    setSavingDept(true)
    try {
      await assignDepartment(complaint.id, departmentId ? Number(departmentId) : null)
      toast.success(departmentId ? 'Department assigned.' : 'Department cleared.')
      onChanged()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSavingDept(false)
    }
  }

  return (
    <Card className="space-y-5 p-5 sm:p-6">
      <h3 className="text-sm font-semibold text-ink">Manage complaint</h3>
      <div className="space-y-2">
        <SelectField label="Status" value={status} onChange={(e) => setStatus(e.target.value)} options={STATUS_OPTIONS} />
        <Button className="w-full" onClick={saveStatus} loading={savingStatus} disabled={status === complaint.status}>Update status</Button>
      </div>
      <div className="space-y-2">
        <SelectField
          label="Department"
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          placeholder="Unassigned"
          options={departments.map((d) => ({ value: String(d.id), label: d.name }))}
        />
        <Button className="w-full" variant="secondary" onClick={saveDepartment} loading={savingDept} disabled={departmentId === (complaint.department ? String(complaint.department.id) : '')}>
          Save department
        </Button>
      </div>
    </Card>
  )
}

export default function AdminComplaintDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { data, error, loading, reload } = useAsync(() => getComplaint(id), [id])
  const departments = useAsync(getDepartments, [])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function remove() {
    setDeleting(true)
    try {
      await deleteComplaint(id)
      toast.success(`Complaint #${id} deleted.`)
      navigate('/admin/complaints', { replace: true })
    } catch (err) {
      toast.error(err.message)
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={data ? `Complaint #${data.id}` : 'Complaint'}
        subtitle="Review the details, assign a department and update the status."
        actions={<Button to="/admin/complaints" variant="secondary"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> All complaints</Button>}
      />
      {loading && !data && <PageLoader label="Loading complaint…" />}
      {error && <Alert type="error" title={error.status === 404 ? 'Complaint not found' : 'Could not load the complaint'}>{error.message}</Alert>}
      {data && (
        <ComplaintDetailView complaint={data}>
          <Card className="p-5 sm:p-6">
            <h3 className="mb-3 text-sm font-semibold text-ink">Citizen</h3>
            <p className="flex items-center gap-2 text-sm text-ink"><User className="h-4 w-4 text-brand-600" aria-hidden="true" />{data.reporter?.fullName}</p>
            <a href={`mailto:${data.reporter?.email}`} className="mt-1.5 flex items-center gap-2 text-sm text-brand-700 hover:underline"><Mail className="h-4 w-4" aria-hidden="true" />{data.reporter?.email}</a>
          </Card>
          {departments.data ? (
            <ManageCard key={`${data.status}-${data.department?.id ?? 'none'}`} complaint={data} departments={departments.data} onChanged={reload} />
          ) : (
            <Card className="p-5 sm:p-6">
              {departments.error ? <Alert type="error" title="Could not load departments">{departments.error.message}</Alert> : <PageLoader label="Loading controls…" />}
            </Card>
          )}
          <Card className="p-5 sm:p-6">
            <h3 className="text-sm font-semibold text-ink">Danger zone</h3>
            <p className="mt-1 text-xs text-ink-muted">Deleting removes the complaint and its history permanently.</p>
            <Button variant="danger" className="mt-3 w-full" onClick={() => setConfirmOpen(true)}><Trash2 className="h-4 w-4" aria-hidden="true" /> Delete complaint</Button>
          </Card>
        </ComplaintDetailView>
      )}
      <ConfirmDialog open={confirmOpen} danger loading={deleting} title="Delete this complaint?" confirmLabel="Delete" onConfirm={remove} onCancel={() => setConfirmOpen(false)}>
        Complaint #{id} and its status history will be removed permanently. This cannot be undone.
      </ConfirmDialog>
    </div>
  )
}
