import type { Role } from '../types/auth'

// Assumption: a Super Admin can do everything an Admin can. Confirm with the team.
export const catalogManagers: Role[] = ['admin', 'super_admin']

// The dossier gives quota management to the Super Admin only.
export const quotaManagers: Role[] = ['super_admin']
