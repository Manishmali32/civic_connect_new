import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import Alert from '../../components/ui/Alert.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { PageLoader } from '../../components/ui/Spinner.jsx'
import useAsync from '../../hooks/useAsync.js'
import useToast from '../../hooks/useToast.js'
import { NOTIFICATIONS_CHANGED } from '../../hooks/useUnreadCount.js'
import { listNotifications, markAllNotificationsRead, markNotificationRead } from '../../services/citizenService.js'
import { formatDateTime } from '../../utils/format.js'

export default function NotificationsPage() {
  const { data, error, loading, reload } = useAsync(listNotifications, [])
  const toast = useToast()
  const navigate = useNavigate()
  const unread = (data || []).filter((n) => !n.seen).length

  async function open(n) {
    try {
      if (!n.seen) {
        await markNotificationRead(n.id)
        window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED))
      }
    } catch {
      /* navigating still works if marking failed */
    }
    if (n.complaintId) navigate(`/citizen/complaints/${n.complaintId}`)
    else reload()
  }

  async function markAll() {
    try {
      await markAllNotificationsRead()
      window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED))
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Notifications"
        subtitle={unread ? `${unread} unread` : 'You are all caught up.'}
        actions={unread > 0 && <Button variant="secondary" onClick={markAll}><CheckCheck className="h-4 w-4" aria-hidden="true" /> Mark all as read</Button>}
      />
      {loading && <PageLoader label="Loading notifications…" />}
      {error && <Alert type="error">{error.message}</Alert>}
      {data && data.length === 0 && (
        <Card><EmptyState icon={Bell} title="No notifications yet">We will tell you when your complaint is submitted, assigned or updated.</EmptyState></Card>
      )}
      {data && data.length > 0 && (
        <Card className="divide-y divide-line overflow-hidden">
          {data.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => open(n)}
              className={`flex w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-slate-50 ${n.seen ? '' : 'bg-brand-50/50'}`}
            >
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.seen ? 'bg-slate-200' : 'bg-brand-600'}`} aria-label={n.seen ? 'Read' : 'Unread'} />
              <span className="min-w-0">
                <span className={`block text-sm ${n.seen ? 'text-ink-muted' : 'font-semibold text-ink'}`}>{n.message}</span>
                <span className="mt-0.5 block text-xs text-ink-muted">{formatDateTime(n.createdAt)}</span>
              </span>
            </button>
          ))}
        </Card>
      )}
    </div>
  )
}
