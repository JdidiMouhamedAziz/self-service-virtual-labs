// MOCK STORE: template changes last until the browser tab is closed.
import type { LabTemplate } from '../types/lab'
import { mockTemplates } from './mockLabData'

const STORAGE_KEY = 'mock-templates'

export function readTemplates(): LabTemplate[] {
  const saved = sessionStorage.getItem(STORAGE_KEY)
  return saved ? (JSON.parse(saved) as LabTemplate[]) : mockTemplates
}

export function writeTemplates(templates: LabTemplate[]) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(templates))
}
