import { NavLink } from 'react-router'
import { navItems } from './navItems'

interface SidebarNavProps {
  onNavigate?: () => void
}

export default function SidebarNav({ onNavigate }: SidebarNavProps) {
  return (
    <nav aria-label="Main" className="d-flex flex-column gap-1">
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className="app-nav-link" onClick={onNavigate}>
          <Icon size={18} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
