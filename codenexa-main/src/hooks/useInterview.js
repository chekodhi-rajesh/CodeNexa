import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client.js'
// Loads the learner's saved questions, mock history and coding progress, and keeps them up to date.
export function useInterview() {
  const [data, setData] = useState(null); const [error, setError] = useState('')
  const refresh = useCallback(async () => { try { setData(await api('/interview')); setError('') } catch (e) { setError(e.message) } }, [])
  useEffect(() => { refresh() }, [refresh])
  const toggleBookmark = useCallback(async (id, on) => {   // the star changes at once, then the server confirms
    setData(d => d && ({ ...d, state: { ...d.state, bookmarks: on ? [...new Set([...d.state.bookmarks, id])] : d.state.bookmarks.filter(x => x !== id) } }))
    try { const r = await api('/interview/bookmarks', { method: 'PUT', body: { id, on } }); setData(d => d && ({ ...d, state: { ...d.state, bookmarks: r.bookmarks } })) }
    catch (e) { setError(e.message); refresh() }
  }, [refresh])
  const saveMock = useCallback(async (payload) => { const r = await api('/interview/mock', { method: 'POST', body: payload }); refresh(); return r.record }, [refresh])
  return { data, error, refresh, toggleBookmark, saveMock }
}
