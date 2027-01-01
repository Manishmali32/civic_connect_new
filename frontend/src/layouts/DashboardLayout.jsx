
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Bell, LogOut, Menu, X } from 'lucide-react'
import Logo from '../components/common/Logo.jsx'
import LanguageSwitcher from '../components/common/LanguageSwitcher.jsx'
import useAuth from '../hooks/useAuth.js'
import useToast from '../hooks/useToast.js'
import useUnreadCount from '../hooks/useUnreadCount.js'
import { initials } from '../utils/format.js'

export default function DashboardLayout({ nav, role }) {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const unread = useUnreadCount(role === 'citizen')

  async function handleLogout() {
    try {
      await logout()
      toast.success('You have been logged out.')
    } catch {
      toast.error('Could not reach the server, but you were logged out on this device.')
    }
    navigate('/login', { replace: true })
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-line px-5">
        <Logo to={role === 'admin' ? '/admin/dashboard' : '/citizen/dashboard'} />
        <button
          type="button"
          className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Sidebar">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-ink-muted hover:bg-slate-100 hover:text-ink'
              }`
            }
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label}
            {to.endsWith('/notifications') && unread > 0 && (
              <span className="ml-auto rounded-full bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white">
                {unread}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-white lg:block">
        {sidebar}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-slate-900/40"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-xl">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-white/90 px-3 backdrop-blur sm:gap-3 sm:px-6">
          <button
            type="button"
            className="rounded-lg p-2 text-ink-muted hover:bg-slate-100 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>

          <span className="hidden rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700 sm:inline-flex">
            {role === 'admin' ? 'Administrator' : 'Citizen'}
          </span>

          <div className="flex-1" />

          <LanguageSwitcher compact />

          {role === 'citizen' && (
            <Link
              to="/citizen/notifications"
              className="relative rounded-lg p-2 text-ink-muted hover:bg-slate-100"
              aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
            >
              <Bell className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
              )}
            </Link>
          )}

          <div className="flex min-w-0 items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-semibold text-white">
              {initials(user?.fullName)}
            </span>
            <div className="hidden min-w-0 text-left leading-tight sm:block">
              <p className="max-w-[10rem] truncate text-sm font-semibold text-ink">
                {user?.fullName}
              </p>
              <p className="max-w-[10rem] truncate text-xs text-ink-muted">
                {user?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium text-ink-muted hover:bg-slate-100 hover:text-ink"
            aria-label="Log out"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Log out</span>
          </button>
        </header>

        <main className="flex-1 px-3 py-5 sm:px-6 sm:py-6 lg:px-8">
          <Outlet />
        </main>

        <footer className="border-t border-line bg-white px-4 py-3 text-center text-xs text-ink-muted">
          © {new Date().getFullYear()} CivicConnect. Building better communities together.
        </footer>
      </div>
    </div>
  )
}
