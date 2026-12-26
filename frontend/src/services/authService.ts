import type { AuthService } from '../types/auth'
import { mockAuthService } from './mockAuthService'

// When the Django endpoints exist, write a real AuthService and use it here.
export const authService: AuthService = mockAuthService
