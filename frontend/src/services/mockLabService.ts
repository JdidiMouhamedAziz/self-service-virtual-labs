// MOCK SERVICE: nothing is really provisioned.
import type { Lab, LabService, QuotaUsage } from '../types/lab'
import { mockCategories, mockLimits, mockTemplates } from './mockLabData'
import { getMockSessionEmail } from './mockAuthService'

const delay = () => new Promise((resolve) => setTimeout(resolve, 500))
const storageKey = () => `mock-labs:${getMockSessionEmail()}`
const readLabs = (): Lab[] => JSON.parse(sessionStorage.getItem(storageKey()) ?? '[]') as Lab[]

function usage(labs: Lab[]): QuotaUsage {
  return {
    ...mockLimits,
    usedLabs: labs.length,
    usedCpu: labs.reduce((total, lab) => total + lab.resources.cpu, 0),
    usedRamGb: labs.reduce((total, lab) => total + lab.resources.ramGb, 0),
  }
}

export const mockLabService: LabService = {
  async getCategories() {
    await delay()
    return mockCategories
  },

  async getTemplates() {
    await delay()
    return mockTemplates
  },

  async getQuota() {
    await delay()
    return usage(readLabs())
  },

  async createLab({ templateId, name }) {
    await delay()
    const template = mockTemplates.find((item) => item.id === templateId)
    if (!template?.isActive) throw new Error('This template is not available.')

    const labs = readLabs()
    const quota = usage(labs)
    if (quota.usedLabs + 1 > quota.maxLabs) throw new Error('Quota exceeded: maximum number of labs reached.')
    if (quota.usedCpu + template.resources.cpu > quota.maxCpu) throw new Error('Quota exceeded: not enough CPU left.')
    if (quota.usedRamGb + template.resources.ramGb > quota.maxRamGb) throw new Error('Quota exceeded: not enough RAM left.')

    const lab: Lab = {
      id: crypto.randomUUID(),
      templateId,
      name,
      status: 'running',
      createdAt: new Date().toISOString(),
      resources: template.resources,
    }
    sessionStorage.setItem(storageKey(), JSON.stringify([...labs, lab]))
    return lab
  },
}
