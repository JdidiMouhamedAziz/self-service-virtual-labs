import { createContext } from 'react'
import type { Credentials, User } from '../types/auth'

export interface AuthContextValue {
  user: User | null
  isRestoring: boolean
  login: (credentials: Credentials) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
