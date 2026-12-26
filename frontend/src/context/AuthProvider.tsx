import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authService } from '../services/authService'
import type { Credentials, User } from '../types/auth'
import { AuthContext } from './authContext'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isRestoring, setIsRestoring] = useState(true)

  useEffect(() => {
    authService
      .restoreSession()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setIsRestoring(false))
  }, [])

  const login = useCallback(async (credentials: Credentials) => {
    setUser(await authService.login(credentials))
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, isRestoring, login, logout }), [user, isRestoring, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
