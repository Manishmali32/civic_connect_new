import { CheckCircle2, Info, TriangleAlert, XCircle } from 'lucide-react'

const STYLES = {
  success: { icon: CheckCircle2, cls: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
  error: { icon: XCircle, cls: 'border-red-200 bg-red-50 text-red-900' },
  info: { icon: Info, cls: 'border-brand-200 bg-brand-50 text-brand-900' },
  warning: { icon: TriangleAlert, cls: 'border-amber-200 bg-amber-50 text-amber-900' },
}

export default function Alert({ type = 'info', title, children, className = '' }) {
  const { icon: Icon, cls } = STYLES[type]
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`flex gap-3 rounded-xl border p-4 ${cls} ${className}`}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="text-sm">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-0.5' : ''}>{children}</div>}
      </div>
    </div>
  )
}
