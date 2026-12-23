import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { TextField } from '../../components/ui/Form.jsx'
import ComplaintCard from '../../components/common/ComplaintCard.jsx'
import useAsync from '../../hooks/useAsync.js'
import { listComplaints } from '../../services/citizenService.js'

export default function TrackComplaintPage() {
  const navigate = useNavigate()
  const [id, setId] = useState('')
  const [error, setError] = useState(null)
  const recent = useAsync(listComplaints, [])

  function onSubmit(e) {
    e.preventDefault()
    const clean = id.trim().replace(/^#/, '')
    if (!/^\d+$/.test(clean)) {
      setError('Enter the numeric complaint ID, for example 12.')
      return
    }
    navigate(`/citizen/complaints/${clean}`)
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Track a complaint" subtitle="Enter a complaint ID to see its status, department and timeline." />
      <Card className="p-5 sm:p-6">
        <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end" noValidate>
          <div className="flex-1">
            <TextField label="Complaint ID" inputMode="numeric" value={id} onChange={(e) => { setId(e.target.value); setError(null) }} error={error} placeholder="e.g. 12" />
          </div>
          <Button type="submit" size="lg"><Search className="h-4 w-4" aria-hidden="true" /> Track</Button>
        </form>
      </Card>
      {recent.data && recent.data.length > 0 && (
        <section className="mt-8" aria-labelledby="recent-track">
          <h2 id="recent-track" className="mb-3 text-sm font-semibold text-ink">Or pick one of your recent complaints</h2>
          <div className="space-y-3">
            {recent.data.slice(0, 3).map((c) => <ComplaintCard key={c.id} complaint={c} to={`/citizen/complaints/${c.id}`} />)}
          </div>
        </section>
      )}
    </div>
  )
}
