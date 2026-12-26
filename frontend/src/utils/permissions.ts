import type { Role } from '../types/auth'

// Assumption: a Super Admin can do everything an Admin can. Confirm with the team.
export const catalogManagers: Role[] = ['admin', 'super_admin']
