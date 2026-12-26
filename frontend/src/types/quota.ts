import type { QuotaUsage } from './lab'

export interface UserQuota extends QuotaUsage {
  userId: string
  email: string
}

export type QuotaLimits = Pick<QuotaUsage, 'maxLabs' | 'maxCpu' | 'maxRamGb'>

export interface QuotaService {
  getUserQuotas(): Promise<UserQuota[]>
  updateLimits(userId: string, limits: QuotaLimits): Promise<void>
}
