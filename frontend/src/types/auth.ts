// Roles come from the design dossier. Confirm the exact values with the backend.
export type Role = 'user' | 'admin' | 'super_admin'

export interface User {
  id: string
  email: string
  role: Role
  isActive: boolean
}

export interface Credentials {
  email: string
  password: string
}

export interface AuthService {
  login(credentials: Credentials): Promise<User>
  logout(): Promise<void>
  /** Returns the signed-in user after a page reload, or null. */
  restoreSession(): Promise<User | null>
}
