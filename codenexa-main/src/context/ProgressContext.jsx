import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api } from '../api/client.js'
import { useAuth } from './AuthContext.jsx'
const Ctx = createContext(null)
export const useProgress = () => useContext(Ctx)
export function ProgressProvider({ children }) {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null); const [loading, setLoading] = useState(false); const [error, setError] = useState('')
  const refresh = useCallback(async () => {
    if (!user) { setSummary(null); return }
    setLoading(true); setError('')
    try { setSummary((await api('/progress')).summary) } catch (e) { setError(e.message) } finally { setLoading(false) }
  }, [user])
  useEffect(() => { refresh() }, [refresh])
  // Day 1 is always open; every other day opens when the day before it is completed.
  const isUnlocked = (day) => day === 1 || !!summary?.completedDays.includes(day - 1)
  return <Ctx.Provider value={{ summary, loading, error, refresh, setSummary, isUnlocked }}>{children}</Ctx.Provider>
}
