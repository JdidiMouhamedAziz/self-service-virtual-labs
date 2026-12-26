import { LogOut } from 'lucide-react'
import { Button } from 'react-bootstrap'
import { useAuth } from '../../hooks/useAuth'
import type { Role } from '../../types/auth'

const roleLabels: Record<Role, string> = {
  user: 'User',
  admin: 'Admin',
  super_admin: 'Super Admin',
}

export default function AccountMenu() {
  const { user, logout } = useAuth()
  if (!user) return null

  return (
    <div className="border-top pt-3 mt-3 px-2">
      <div className="small fw-semibold text-break">{user.email}</div>
      <div className="small text-secondary mb-2">{roleLabels[user.role]}</div>
      <Button variant="outline-secondary" size="sm" onClick={() => void logout()}>
        <LogOut size={16} className="me-2" aria-hidden="true" />
        Sign out
      </Button>
    </div>
  )
}
