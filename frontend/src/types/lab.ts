// Based on the dossier's data model.
export interface LabCategory {
  id: string
  name: string
}

export interface LabTemplate {
  id: string
  categoryId: string
  name: string
  provider: 'docker' | 'proxmox'
  /** Not in the dossier model yet, but needed to handle disabled templates. */
  isActive: boolean
  resources: { cpu: number; ramGb: number; storageGb: number }
}

// Assumed values. Confirm the real statuses with the backend.
export type LabStatus = 'running' | 'stopped'

export interface Lab {
  id: string
  templateId: string
  name: string
  status: LabStatus
  createdAt: string
  resources: LabTemplate['resources']
}

export interface QuotaUsage {
  maxLabs: number
  maxCpu: number
  maxRamGb: number
  usedLabs: number
  usedCpu: number
  usedRamGb: number
}

export interface CreateLabInput {
  templateId: string
  name: string
}

export interface LabService {
  getCategories(): Promise<LabCategory[]>
  getTemplates(): Promise<LabTemplate[]>
  getQuota(): Promise<QuotaUsage>
  createLab(input: CreateLabInput): Promise<Lab>
}
