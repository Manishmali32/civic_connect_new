import { Navigate, Outlet, useLocation } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'
import { PageLoader } from '../components/ui/Spinner.jsx'
import { homePathFor } from '../utils/format.js'

/**
 * Only lets a logged-in user with the given role through ('CITIZEN' | 'ADMIN').
 * This is a usability layer; the real enforcement is the backend (401/403).
 */
export function RequireRole({ role }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <PageLoader label="Checking your session…" />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (user.role !== role) return <Navigate to={homePathFor(user)} replace />
  return <Outlet />
}

/** Login / register pages: logged-in users are sent to their own dashboard. */
export function PublicOnly() {
  const { user, loading } = useAuth()
  if (loading) return <PageLoader label="Loading…" />
  if (user) return <Navigate to={homePathFor(user)} replace />
  return <Outlet />
}
