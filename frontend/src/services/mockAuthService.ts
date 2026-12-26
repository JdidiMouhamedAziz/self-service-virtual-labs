// MOCK DATA: for development only. This is not real security.
import type { AuthService, User } from '../types/auth'

export const MOCK_PASSWORD = 'password123'

export const mockUsers: User[] = [
  { id: 'mock-1', email: 'user@example.com', role: 'user', isActive: true },
  { id: 'mock-2', email: 'admin@example.com', role: 'admin', isActive: true },
  { id: 'mock-3', email: 'superadmin@example.com', role: 'super_admin', isActive: true },
  { id: 'mock-4', email: 'disabled@example.com', role: 'user', isActive: false },
]

const STORAGE_KEY = 'mock-session'
const delay = () => new Promise((resolve) => setTimeout(resolve, 500))
const findUser = (email: string | null) => mockUsers.find((user) => user.email === email)

export const mockAuthService: AuthService = {
  async login({ email, password }) {
    await delay()
    const user = findUser(email.trim().toLowerCase())
    if (!user || password !== MOCK_PASSWORD) throw new Error('Incorrect email or password.')
    if (!user.isActive) throw new Error('This account is disabled.')
    sessionStorage.setItem(STORAGE_KEY, user.email)
    return user
  },

  async logout() {
    sessionStorage.removeItem(STORAGE_KEY)
  },

  async restoreSession() {
    return findUser(sessionStorage.getItem(STORAGE_KEY)) ?? null
  },
}

/** Used only by the other mock services. */
export const getMockSessionEmail = () => sessionStorage.getItem(STORAGE_KEY)

export const getMockSessionUser = () => findUser(getMockSessionEmail()) ?? null
