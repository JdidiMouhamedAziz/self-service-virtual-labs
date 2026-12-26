import { Link, Outlet } from 'react-router'
import { useAuth } from '../../hooks/useAuth'
import type { Role } from '../../types/auth'
import EmptyState from '../common/EmptyState'

// This only controls what is shown. Django must enforce the permission too.
export default function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth()

  if (!user || !roles.includes(user.role)) {
    return (
      <EmptyState
        title="Access denied"
        message="Your account cannot open this page."
        action={<Link to="/dashboard">Back to the dashboard</Link>}
      />
    )
  }
  return <Outlet />
}
