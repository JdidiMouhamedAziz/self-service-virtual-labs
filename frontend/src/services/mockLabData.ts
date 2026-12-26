// MOCK DATA: the sizes and limits below are invented for development.
import type { LabCategory, LabTemplate } from '../types/lab'

export const mockCategories: LabCategory[] = [
  { id: 'database', name: 'Database' },
  { id: 'development', name: 'Development' },
  { id: 'vm', name: 'Virtual Machine' },
]

const small = { cpu: 1, ramGb: 1, storageGb: 5 }
const medium = { cpu: 2, ramGb: 2, storageGb: 10 }

const docker = (id: string, categoryId: string, name: string, resources = small): LabTemplate => ({
  id,
  categoryId,
  name,
  provider: 'docker',
  imageName: `mock/${id}`,
  isActive: true,
  resources,
})

export const mockTemplates: LabTemplate[] = [
  docker('postgresql', 'database', 'PostgreSQL'),
  docker('mysql', 'database', 'MySQL'),
  docker('mongodb', 'database', 'MongoDB'),
  docker('php', 'development', 'PHP', medium),
  docker('python', 'development', 'Python', medium),
  docker('java', 'development', 'Java', medium),
  docker('javascript', 'development', 'JavaScript', medium),
]

export const mockLimits = { maxLabs: 3, maxCpu: 4, maxRamGb: 4 }
