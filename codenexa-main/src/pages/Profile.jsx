import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useProgress } from '../context/ProgressContext.jsx'
import { achievements } from '../data/achievements.js'
import { TOTAL_DAYS } from '../data/syllabus.js'
import { levels } from '../data/levels.js'
const Bar = ({ value, label }) => <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100" aria-label={label}><div style={{ width: value + '%' }} /></div>
const Stat = ({ label, value, sub }) => <div className="card stat"><p className="muted">{label}</p><div className="big">{value}</div>{sub && <p className="muted">{sub}</p>}</div>
const label = (x) => x ? `Day ${x.day} ${x.level[0].toUpperCase() + x.level.slice(1)}` : 'No attempts yet'
export default function Profile() {
  const { user } = useAuth(); const { summary: s, loading, error, refresh } = useProgress()
  if (loading || (!s && !error)) return <div className="page-stub" role="status">Loading your profile…</div>
  if (error) return <div className="page-stub"><div className="alert" role="alert">{error}</div><br /><button className="btn" onClick={refresh}>Try again</button></div>
  const pct = Math.round((s.completedCount / TOTAL_DAYS) * 100); const earned = achievements.filter(a => a.earned(s))
  const all = Object.values(s.days || {})
  const perLevel = levels.map(l => { const rows = all.map(d => d[l.slug]).filter(Boolean)
    return { ...l, attempts: rows.reduce((n, r) => n + r.attempts, 0), passed: rows.filter(r => r.passed).length, best: rows.length ? Math.max(...rows.map(r => r.best)) : null } })
  return (<div className="section"><div className="container">
    <div className="profile-head"><div className="avatar" aria-hidden="true">{user.username[0].toUpperCase()}</div>
      <div><h1>{user.username}</h1><p className="muted">{user.email} · Member since {new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p></div>
      <Link className="btn" to="/settings" style={{ marginLeft: 'auto' }}>Settings</Link></div>
    <div className="card" style={{ margin: '24px 0 18px' }}><h3>Learning progress</h3><Bar value={pct} label="Course progress" />
      <p className="muted" style={{ marginTop: 8 }}>{s.completedCount} of {TOTAL_DAYS} days completed ({pct}%){s.currentDay ? ` · Next: Day ${s.currentDay}` : ' · Course complete!'}</p></div>
    <div className="grid" style={{ marginBottom: 18 }}>
      <Stat label="Total XP" value={s.xp} sub={`${s.xpPerLevel - s.xpIntoLevel} XP to the next level`} /><Stat label="Level" value={s.level} />
      <Stat label="Learning streak" value={`${s.streak} ${s.streak === 1 ? 'day' : 'days'}`} />
      <Stat label="Best score" value={s.best ? s.best.percent + '%' : '–'} sub={label(s.best)} /><Stat label="Latest score" value={s.latest ? s.latest.percent + '%' : '–'} sub={label(s.latest)} /></div>
    <h2 className="lh">Scores by difficulty</h2>
    <div className="tablewrap card" style={{ padding: 0 }}><table className="tests"><thead><tr><th>Level</th><th>Attempts</th><th>Days passed</th><th>Best score</th></tr></thead>
      <tbody>{perLevel.map(l => <tr key={l.slug}><td>{l.title}</td><td>{l.attempts}</td><td>{l.passed}</td><td>{l.best === null ? '–' : l.best + '%'}</td></tr>)}</tbody></table></div>
    <h2 className="lh">Achievements <Link to="/achievements" className="muted" style={{ fontSize: '.9rem', marginLeft: 10 }}>{earned.length} of {achievements.length} →</Link></h2>
    {earned.length === 0 ? <p className="muted">Complete your first day to earn your first badge.</p>
      : <div className="badges">{earned.map(a => <div key={a.id} className="card badge"><div className="ic" aria-hidden="true">{a.icon}</div><h3>{a.name}</h3></div>)}</div>}
  </div></div>)
}
