import { CheckCircle2, ClipboardList, Clock, Hourglass, PlusCircle, Search, UserCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { PageLoader } from '../../components/ui/Spinner.jsx'
import ComplaintCard from '../../components/common/ComplaintCard.jsx'
import useAsync from '../../hooks/useAsync.js'
import useAuth from '../../hooks/useAuth.js'
import { getStats, listComplaints } from '../../services/citizenService.js'

const ACTIONS = [
  { to: '/citizen/complaints/new', icon: PlusCircle, label: 'Register new complaint', text: 'Report an issue with a photo and map location' },
  { to: '/citizen/track', icon: Search, label: 'Track a complaint', text: 'Look up a complaint by its ID' },
  { to: '/citizen/profile', icon: UserCircle, label: 'My profile', text: 'Update your contact details' },
]

export default function DashboardPage() {
  const { user } = useAuth()
  const stats = useAsync(getStats, [])
  const complaints = useAsync(listComplaints, [])

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={`Hello, ${user.fullName.split(' ')[0]} 👋`}
        subtitle="Here is what is happening with your complaints."
        actions={<Button to="/citizen/complaints/new"><PlusCircle className="h-4 w-4" aria-hidden="true" /> New complaint</Button>}
      />

      {stats.error && <Alert type="error" title="Could not load your statistics" className="mb-4">{stats.error.message}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total complaints" value={stats.data?.total} icon={ClipboardList} tone="blue" />
        <StatCard label="Pending" value={stats.data?.pending} icon={Hourglass} tone="amber" hint="Submitted, awaiting action" />
        <StatCard label="In progress" value={stats.data?.inProgress} icon={Clock} tone="slate" />
        <StatCard label="Resolved" value={stats.data?.resolved} icon={CheckCircle2} tone="green" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2" aria-labelledby="recent-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="recent-heading" className="text-lg font-semibold text-ink">Recent complaints</h2>
            <Link to="/citizen/complaints" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
          </div>
          {complaints.loading && <PageLoader label="Loading complaints…" />}
          {complaints.error && <Alert type="error">{complaints.error.message}</Alert>}
          {complaints.data && complaints.data.length === 0 && (
            <Card>
              <EmptyState icon={ClipboardList} title="No complaints yet" action={<Button to="/citizen/complaints/new">Register your first complaint</Button>}>
                Spotted a pothole, garbage pile or broken light? Report it in under a minute.
              </EmptyState>
            </Card>
          )}
          <div className="space-y-3">
            {complaints.data?.slice(0, 5).map((c) => (
              <ComplaintCard key={c.id} complaint={c} to={`/citizen/complaints/${c.id}`} />
            ))}
          </div>
        </section>

        <aside aria-label="Quick actions" className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">Quick actions</h2>
          {ACTIONS.map(({ to, icon: Icon, label, text }) => (
            <Link key={to} to={to} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm transition hover:border-brand-300 hover:shadow-md">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <span>
                <span className="block text-sm font-semibold text-ink">{label}</span>
                <span className="block text-xs text-ink-muted">{text}</span>
              </span>
            </Link>
          ))}
        </aside>
      </div>
    </div>
  )
}
