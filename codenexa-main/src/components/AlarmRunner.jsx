import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProgress } from '../context/ProgressContext.jsx'
import { getDay } from '../data/syllabus.js'
import { dueAlarm } from '../utils/alarm.js'
import { registerServiceWorker, showReminder, playChime } from '../utils/notify.js'
// Checks the alarm every 30 seconds while CodeNexa is open (even in a background tab). Closed-browser reminders need Phase 8.
export default function AlarmRunner() {
  const { user } = useAuth(); const { settings } = useSettings() || {}; const { summary } = useProgress() || {}
  const [banner, setBanner] = useState(null); const live = useRef({}); live.current = { settings, summary }
  useEffect(() => { if (user) registerServiceWorker() }, [user])
  useEffect(() => {
    if (!user) return
    const KEY = 'codenexa.alarm.last.' + user.id
    function check() {
      const s = live.current.settings; if (!s) return
      let last = null; try { last = localStorage.getItem(KEY) } catch { /* ignore */ }
      const key = dueAlarm(s.alarm, new Date(), last); if (!key) return
      try { localStorage.setItem(KEY, key) } catch { /* ignore */ }
      const day = live.current.summary?.currentDay
      const body = day ? `Day ${day}: ${getDay(day).topic}. Keep your streak going!` : 'Your daily Python mission is waiting.'
      showReminder({ title: 'Time to learn Python! 🐍', body }); if (s.alarm.sound) playChime(); setBanner(body)
    }
    check(); const id = setInterval(check, 30000); document.addEventListener('visibilitychange', check)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', check) }
  }, [user])
  if (!banner) return null
  return (<div className="alarm-banner" role="alert"><span>⏰ <strong>Time to learn!</strong> {banner}</span>
    <Link className="btn btn-primary" to="/dashboard" onClick={() => setBanner(null)}>Open dashboard</Link>
    <button className="btn" onClick={() => setBanner(null)}>Dismiss</button></div>)
}
