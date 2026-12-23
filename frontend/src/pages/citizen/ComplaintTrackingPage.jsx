import { useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { PageLoader } from '../../components/ui/Spinner.jsx'
import ComplaintDetailView from '../../components/common/ComplaintDetailView.jsx'
import useAsync from '../../hooks/useAsync.js'
import { getComplaint } from '../../services/citizenService.js'

export default function ComplaintTrackingPage() {
  const { id } = useParams()
  const { data, error, loading } = useAsync(() => getComplaint(id), [id])

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={data ? `Complaint #${data.id}` : 'Track complaint'}
        subtitle="Follow your complaint from submission to resolution."
        actions={<Button to="/citizen/complaints" variant="secondary"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> My complaints</Button>}
      />
      {loading && <PageLoader label="Loading complaint…" />}
      {error && (
        <Alert type="error" title={error.status === 404 ? 'Complaint not found' : 'Could not load the complaint'}>
          {error.status === 404 ? 'Check the complaint ID. You can only track complaints you registered.' : error.message}
        </Alert>
      )}
      {data && <ComplaintDetailView complaint={data} />}
    </div>
  )
}
