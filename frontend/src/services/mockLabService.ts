// MOCK SERVICE: nothing is really provisioned.
import type { Lab, LabService, QuotaUsage } from '../types/lab'
import { catalogManagers } from '../utils/permissions'
import { mockCategories, mockLimits } from './mockLabData'
import { getMockSessionEmail, getMockSessionUser } from './mockAuthService'
import { readTemplates, writeTemplates } from './mockTemplateStore'

const delay = () => new Promise((resolve) => setTimeout(resolve, 500))
const storageKey = () => `mock-labs:${getMockSessionEmail()}`
const writeLabs = (labs: Lab[]) => sessionStorage.setItem(storageKey(), JSON.stringify(labs))
const readLabs = (): Lab[] => JSON.parse(sessionStorage.getItem(storageKey()) ?? '[]') as Lab[]

function findLab(id: string): Lab {
  const lab = readLabs().find((item) => item.id === id)
  if (!lab) throw new Error('Laboratory not found.')
  return lab
}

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
    return readTemplates()
  },

  async saveTemplate(input) {
    await delay()
    const user = getMockSessionUser()
    if (!user || !catalogManagers.includes(user.role)) throw new Error('You cannot manage templates.')

    const templates = readTemplates()
    const name = input.name.trim()
    const duplicate = templates.some((item) => item.id !== input.id && item.name.toLowerCase() === name.toLowerCase())
    if (duplicate) throw new Error('A template with this name already exists.')

    const template = { ...input, name, id: input.id ?? crypto.randomUUID() }
    writeTemplates(
      input.id ? templates.map((item) => (item.id === input.id ? template : item)) : [...templates, template],
    )
    return template
  },

  async getQuota() {
    await delay()
    return usage(readLabs())
  },

  async createLab({ templateId, name }) {
    await delay()
    const template = readTemplates().find((item) => item.id === templateId)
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
    writeLabs([...labs, lab])
    return lab
  },

  async getLabs() {
    await delay()
    return readLabs()
  },

  async getLab(id) {
    await delay()
    return readLabs().find((lab) => lab.id === id) ?? null
  },

  async runAction(id, action) {
    await delay()
    const lab = findLab(id)
    if (action === 'start' && lab.status === 'running') throw new Error('This lab is already running.')
    if (action !== 'start' && lab.status === 'stopped') throw new Error('This lab is already stopped.')

    const updated: Lab = { ...lab, status: action === 'stop' ? 'stopped' : 'running' }
    writeLabs(readLabs().map((item) => (item.id === id ? updated : item)))
    return updated
  },

  // keepData has no effect here: the mock stores no lab data.
  async deleteLab(id) {
    await delay()
    findLab(id)
    writeLabs(readLabs().filter((lab) => lab.id !== id))
  },

  async getAccess(id) {
    await delay()
    const lab = findLab(id)
    const template = readTemplates().find((item) => item.id === lab.templateId)
    const host = 'mock.invalid'
    const fields =
      template?.categoryId === 'database'
        ? [
            { label: 'Host', value: host },
            { label: 'Username', value: 'mock_user' },
          ]
        : [{ label: 'Editor address', value: `https://${host}/editor` }]
    return { fields, secret: 'mock-secret-not-real' }
  },
}
