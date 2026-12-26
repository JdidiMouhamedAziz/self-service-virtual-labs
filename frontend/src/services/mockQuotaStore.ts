// MOCK STORE: quota changes last until the browser tab is closed.
import type { Lab, QuotaUsage } from '../types/lab'
import type { QuotaLimits } from '../types/quota'
import { mockLimits } from './mockLabData'

const limitsKey = (email: string) => `mock-limits:${email}`

export function readLimits(email: string): QuotaLimits {
  const saved = sessionStorage.getItem(limitsKey(email))
  return saved ? (JSON.parse(saved) as QuotaLimits) : mockLimits
}

export function writeLimits(email: string, limits: QuotaLimits) {
  sessionStorage.setItem(limitsKey(email), JSON.stringify(limits))
}

export function computeUsage(email: string, labs: Lab[]): QuotaUsage {
  return {
    ...readLimits(email),
    usedLabs: labs.length,
    usedCpu: labs.reduce((total, lab) => total + lab.resources.cpu, 0),
    usedRamGb: labs.reduce((total, lab) => total + lab.resources.ramGb, 0),
  }
}
