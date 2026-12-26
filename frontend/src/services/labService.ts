import type { LabService } from '../types/lab'
import { mockLabService } from './mockLabService'

// When the Django endpoints exist, write a real LabService and use it here.
export const labService: LabService = mockLabService
