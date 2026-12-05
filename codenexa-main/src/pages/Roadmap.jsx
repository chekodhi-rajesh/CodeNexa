import { Link } from 'react-router-dom'
import { groups, days } from '../data/syllabus.js'
import { dayPath } from '../utils/routes.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useProgress } from '../context/ProgressContext.jsx'
export default function Roadmap() {
  const { user } = useAuth(); const { summary: s, loading, error, isUnlocked } = useProgress()
  const track = !!(user && s)   // logged-out visitors can browse; progress shows once logged in
  return (<div className="section"><div className="container">
    <h1>45-Day Roadmap</h1><p className="lead">Pick a day to see its goals and choose a challenge.</p>
    {user && loading && <p className="muted" role="status">Loading your progress…</p>}
    {user && error && <div className="alert" role="alert">Could not load your progress. Days may look unlocked until it loads.</div>}
    {track && <p className="muted" style={{ marginBottom: 24 }}>{s.completedCount} of 45 days completed</p>}
    {groups.map(g => (<div key={g.name} style={{ marginBottom: 40 }}>
      <h2 style={{ fontSize: '1.3rem', marginBottom: 14 }}>{g.name} <span className="muted">(Days {g.from}–{g.to})</span></h2>
      <div className="phases">{days.filter(d => d.day >= g.from && d.day <= g.to).map(d => {
        const done = track && s.completedDays.includes(d.day), locked = track && !isUnlocked(d.day), cur = track && s.currentDay === d.day
        const inner = <><b>Day {d.day}</b>{d.topic}<br /><small>{done ? '✓ Completed' : locked ? '🔒 Locked' : cur ? 'Current day' : ''}</small></>
        return locked ? <div key={d.day} className="card phase locked" aria-disabled="true">{inner}</div>
          : <Link key={d.day} to={dayPath(d.day)} className={'card phase' + (done ? ' done' : cur ? ' current' : '')}>{inner}</Link> })}</div>
    </div>))}
  </div></div>)
}
