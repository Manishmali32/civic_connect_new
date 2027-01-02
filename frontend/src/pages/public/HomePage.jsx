
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  ShieldCheck,
  Smartphone,
  ArrowRight,
} from 'lucide-react'

import Button from '../../components/ui/Button.jsx'
import useAsync from '../../hooks/useAsync.js'
import { getPublicStats } from '../../services/publicService.js'

const FEATURES = [
  {
    icon: MapPin,
    title: 'Pin the exact location',
    description:
      'Use your location or drop a pin on the map so authorities can find the issue quickly.',
  },
  {
    icon: Smartphone,
    title: 'Report from any device',
    description:
      'Report civic problems easily using your mobile, tablet or desktop.',
  },
  {
    icon: Clock,
    title: 'Track every step',
    description:
      'Follow your complaint from submission to progress and final resolution.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure and accountable',
    description:
      'Your information stays protected and every complaint update is recorded.',
  },
]

function StatBox({ icon: Icon, label, value, color }) {
  const colors = {
    blue: 'border-blue-100 bg-blue-50 text-blue-700',
    green: 'border-green-100 bg-green-50 text-green-700',
    amber: 'border-amber-100 bg-amber-50 text-amber-700',
  }

  return (
    <div className={`flex items-center gap-4 rounded-xl border p-4 ${colors[color]}`}>
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white">
        <Icon size={25} />
      </div>

      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-1 text-2xl font-bold">{value ?? 0}</p>
      </div>
    </div>
  )
}

export default function HomePage() {
  const { data: stats, error, loading } = useAsync(getPublicStats, [])

  return (
    <main className="bg-white">

      {/* HERO SECTION */}

      <section className="relative isolate min-h-[650px] overflow-hidden bg-slate-950">

        {/* Actual background image */}
        <img
          src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2200&q=90"
          alt="Modern city buildings"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />

        {/* Dark overlay */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-emerald-950/90 via-emerald-950/70 to-slate-950/30" />

        <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2">

          {/* LEFT SIDE */}

          <div className="max-w-2xl">

            <div className="inline-flex items-center gap-2 rounded-full border border-green-300/30 bg-green-900/60 px-4 py-2 text-sm font-semibold text-green-200 backdrop-blur-md">
              <CheckCircle2 size={17} />
              Smart Citizen Complaint Management
            </div>

            <h1 className="mt-8 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your Voice.
              <br />
              Our{' '}
              <span className="text-green-400">
                Responsibility.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-200 sm:text-lg">
              Report civic issues, track complaint progress, and help
              build a better community. CivicConnect brings citizens
              and local authorities together for faster resolutions.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">

              <Button to="/register" size="lg">
                Lodge a Complaint
                <ArrowRight className="ml-2 inline h-4 w-4" />
              </Button>

              <Button to="/login" variant="secondary" size="lg">
                Track Your Complaint
              </Button>

            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-4 text-sm font-medium text-white">

              <span className="flex items-center gap-2">
                <ShieldCheck className="text-green-400" size={20} />
                Secure reporting
              </span>

              <span className="flex items-center gap-2">
                <Clock className="text-green-400" size={20} />
                Status tracking
              </span>

              <span className="flex items-center gap-2">
                <MapPin className="text-green-400" size={20} />
                Location based
              </span>

            </div>
          </div>

          {/* RIGHT SIDE - STATISTICS */}

          <div className="rounded-3xl border border-white/60 bg-white/95 p-6 shadow-2xl backdrop-blur-xl sm:p-8">

            <p className="text-sm font-bold uppercase tracking-wider text-green-700">
              CivicConnect Overview
            </p>

            <h2 className="mt-3 text-2xl font-bold text-slate-900">
              Community at a glance
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Live complaint statistics from the platform.
            </p>

            <div className="mt-6 space-y-3">

              {loading && (
                <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                  Loading community statistics...
                </div>
              )}

              {!loading && stats && (
                <>
                  <StatBox
                    icon={ClipboardList}
                    label="Total reports"
                    value={stats.totalComplaints}
                    color="blue"
                  />

                  <StatBox
                    icon={CheckCircle2}
                    label="Resolved"
                    value={stats.resolvedComplaints}
                    color="green"
                  />

                  <StatBox
                    icon={Clock}
                    label="In progress"
                    value={stats.inProgressComplaints}
                    color="amber"
                  />
                </>
              )}

              {!loading && error && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="font-semibold text-amber-800">
                    Statistics temporarily unavailable
                  </p>

                  <p className="mt-1 text-sm text-amber-700">
                    Please check your connection and try again later.
                  </p>
                </div>
              )}

            </div>

            <div className="mt-5 flex gap-3 rounded-xl bg-green-50 p-4">

              <CheckCircle2
                className="mt-1 shrink-0 text-green-700"
                size={22}
              />

              <div>
                <p className="font-bold text-green-800">
                  Every report matters.
                </p>

                <p className="mt-1 text-sm leading-6 text-green-700">
                  Together, we can make our communities cleaner,
                  safer and better.
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}

      <section className="bg-gradient-to-b from-slate-50 to-white px-5 py-20 sm:px-8">

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">

            <p className="text-sm font-bold uppercase tracking-widest text-green-700">
              Why CivicConnect?
            </p>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Making civic services better for everyone
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              A simple and transparent way to report local problems
              and follow their resolution.
            </p>

          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-green-200 hover:shadow-xl"
              >

                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-green-700 transition-colors group-hover:bg-green-700 group-hover:text-white">
                  <Icon size={27} />
                </div>

                <h3 className="mt-6 text-lg font-bold text-slate-900">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {description}
                </p>

              </div>
            ))}

          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}

      <section className="px-5 pb-20 sm:px-8">

        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-green-800 to-emerald-600 px-6 py-14 text-center shadow-xl sm:px-12">

          <h2 className="text-3xl font-extrabold text-white">
            Be the change your community needs.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-green-100">
            Raise your voice, report civic issues and help create
            a better place for everyone.
          </p>

          <div className="mt-8">
            <Button to="/register" size="lg" variant="secondary">
              Get Started
              <ArrowRight className="ml-2 inline h-4 w-4" />
            </Button>
          </div>

        </div>
      </section>

    </main>
  )
}
