import { CheckCircle2, ClipboardList, Clock, MapPin, ShieldCheck, Smartphone } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Alert from '../../components/ui/Alert.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import { PageLoader } from '../../components/ui/Spinner.jsx'
import useAsync from '../../hooks/useAsync.js'
import { getPublicStats } from '../../services/publicService.js'

const FEATURES = [
  { icon: MapPin, title: 'Pin the exact location', text: 'Use your GPS or drop a pin on the map so crews find the problem fast.' },
  { icon: Smartphone, title: 'Report from any device', text: 'A fast, responsive experience on phones, tablets and desktops.' },
  { icon: Clock, title: 'Track every step', text: 'Follow your complaint from Submitted to In Progress to Resolved.' },
  { icon: ShieldCheck, title: 'Secure and accountable', text: 'Your data stays private and every update is recorded.' },
]

export default function HomePage() {
  const { data: stats, error, loading } = useAsync(getPublicStats, [])

  return (
    <>
      <section className="border-b border-line bg-gradient-to-b from-brand-50 to-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Smart citizen complaint management
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Report civic issues.
              <br />
              Watch them get <span className="text-brand-600">resolved</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-muted">
              Potholes, garbage, drainage, broken street lights — report them in seconds and follow progress
              until the issue is fixed.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/register" size="lg">Report an issue</Button>
              <Button to="/login" variant="secondary" size="lg">Log in</Button>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-white p-6 shadow-sm">
            <p className="mb-4 text-sm font-semibold text-ink">Live community stats</p>
            {loading && <PageLoader label="Loading stats…" />}
            {error && <Alert type="error" title="Could not load stats">{error.message}</Alert>}
            {stats && (
              <div className="grid gap-3 sm:grid-cols-1">
                <StatCard label="Total reports" value={stats.totalComplaints} icon={ClipboardList} tone="blue" />
                <StatCard label="Resolved" value={stats.resolvedComplaints} icon={CheckCircle2} tone="green" />
                <StatCard label="In progress" value={stats.inProgressComplaints} icon={Clock} tone="amber" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold tracking-tight text-ink">Everything you need to get issues fixed</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-line bg-white p-6 shadow-sm">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold text-ink">{title}</h3>
              <p className="mt-1 text-sm text-ink-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
