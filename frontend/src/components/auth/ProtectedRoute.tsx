import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth'
import LoadingState from '../common/LoadingState'

export default function ProtectedRoute() {
  const { user, isRestoring } = useAuth()
  const location = useLocation()

  if (isRestoring) return <LoadingState />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
