import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api } from '../api/client.js'
const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => { api('/auth/me').then(d => setUser(d.user)).catch(() => setUser(null)).finally(() => setLoading(false)) }, [])
  const login = useCallback(async (body) => setUser((await api('/auth/login', { method: 'POST', body })).user), [])
  const register = useCallback(async (body) => setUser((await api('/auth/register', { method: 'POST', body })).user), [])
  const logout = useCallback(async () => { await api('/auth/logout', { method: 'POST' }).catch(() => {}); setUser(null) }, [])
  return <Ctx.Provider value={{ user, loading, login, register, logout }}>{children}</Ctx.Provider>
}
