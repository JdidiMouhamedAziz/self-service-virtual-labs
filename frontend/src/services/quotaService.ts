import type { QuotaService } from '../types/quota'
import { mockQuotaService } from './mockQuotaService'

// When the Django endpoints exist, write a real QuotaService and use it here.
export const quotaService: QuotaService = mockQuotaService
