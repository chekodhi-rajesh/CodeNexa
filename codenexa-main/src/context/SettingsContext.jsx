import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api } from '../api/client.js'
import { useAuth } from './AuthContext.jsx'
const Ctx = createContext(null)
export const useSettings = () => useContext(Ctx)
const STYLE_KEY = 'codenexa.lessonStyle'   // the lesson page already reads this key
const remember = (style) => { try { localStorage.setItem(STYLE_KEY, style) } catch { /* private mode */ } }
export function SettingsProvider({ children }) {
  const { user } = useAuth(); const [settings, setSettings] = useState(null); const [error, setError] = useState('')
  useEffect(() => {
    if (!user) { setSettings(null); return }
    let live = true
    api('/settings').then(d => { if (!live) return; setSettings(d.settings); try { if (!localStorage.getItem(STYLE_KEY)) remember(d.settings.lessonStyle) } catch { /* ignore */ } })
      .catch(e => live && setError(e.message))
    return () => { live = false }
  }, [user])
  const save = useCallback(async (patch) => {   // throws with .fields when a value is refused
    const d = await api('/settings', { method: 'PUT', body: patch }); setSettings(d.settings); if (patch.lessonStyle) remember(d.settings.lessonStyle); return d.settings
  }, [])
  return <Ctx.Provider value={{ settings, error, save }}>{children}</Ctx.Provider>
}
