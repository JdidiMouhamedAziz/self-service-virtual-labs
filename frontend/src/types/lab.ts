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
  imageName: string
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

export interface LabAccess {
  /** Label and value pairs, because each lab type exposes different details. */
  fields: { label: string; value: string }[]
  secret: string
}

export type LabAction = 'start' | 'stop' | 'restart'

/** A template to create (no id) or update (with id). */
export type TemplateInput = Omit<LabTemplate, 'id'> & { id?: string }

export interface LabService {
  saveTemplate(input: TemplateInput): Promise<LabTemplate>
  getCategories(): Promise<LabCategory[]>
  getTemplates(): Promise<LabTemplate[]>
  getQuota(): Promise<QuotaUsage>
  createLab(input: CreateLabInput): Promise<Lab>
  getLabs(): Promise<Lab[]>
  /** Resolves to null when the lab does not exist or belongs to someone else. */
  getLab(id: string): Promise<Lab | null>
  runAction(id: string, action: LabAction): Promise<Lab>
  deleteLab(id: string, options: { keepData: boolean }): Promise<void>
  getAccess(id: string): Promise<LabAccess>
}
