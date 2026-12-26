// MOCK SERVICE
import type { QuotaService } from '../types/quota'
import { quotaManagers } from '../utils/permissions'
import { getMockSessionUser, mockUsers } from './mockAuthService'
import { readLabsFor } from './mockLabService'
import { computeUsage, writeLimits } from './mockQuotaStore'

const delay = () => new Promise((resolve) => setTimeout(resolve, 500))

function requireQuotaManager() {
  const user = getMockSessionUser()
  if (!user || !quotaManagers.includes(user.role)) throw new Error('You cannot manage quotas.')
}

export const mockQuotaService: QuotaService = {
  async getUserQuotas() {
    await delay()
    requireQuotaManager()
    return mockUsers.map((user) => ({
      userId: user.id,
      email: user.email,
      ...computeUsage(user.email, readLabsFor(user.email)),
    }))
  },

  async updateLimits(userId, limits) {
    await delay()
    requireQuotaManager()
    const user = mockUsers.find((item) => item.id === userId)
    if (!user) throw new Error('User not found.')
    writeLimits(user.email, limits)
  },
}
