import { Boxes, Gauge, History, LayoutDashboard, MonitorCog, Settings, User } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Role } from '../../types/auth'
import { catalogManagers, quotaManagers } from '../../utils/permissions'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Leave empty to show the link to everyone. */
  roles?: Role[]
}

export const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/catalog', label: 'Catalog', icon: Boxes },
  { to: '/labs', label: 'My labs', icon: MonitorCog },
  { to: '/history', label: 'History', icon: History },
  { to: '/admin/templates', label: 'Templates', icon: Settings, roles: catalogManagers },
  { to: '/admin/quotas', label: 'Quotas', icon: Gauge, roles: quotaManagers },
  { to: '/profile', label: 'Profile', icon: User },
]
