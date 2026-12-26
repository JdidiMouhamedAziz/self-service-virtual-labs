import { NavLink } from 'react-router'
import { useAuth } from '../../hooks/useAuth'
import { navItems } from './navItems'

interface SidebarNavProps {
  onNavigate?: () => void
}

export default function SidebarNav({ onNavigate }: SidebarNavProps) {
  const { user } = useAuth()
  const visibleItems = navItems.filter((item) => !item.roles || (user && item.roles.includes(user.role)))

  return (
    <nav aria-label="Main" className="d-flex flex-column gap-1">
      {visibleItems.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className="app-nav-link" onClick={onNavigate}>
          <Icon size={18} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
