import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'

export default function Logo({ to = '/', className = '' }) {
  return (
    <Link to={to} className={`inline-flex items-center gap-2.5 font-bold tracking-tight text-ink ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-lg">CivicConnect</span>
    </Link>
  )
}
