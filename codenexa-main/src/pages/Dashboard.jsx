import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useProgress } from '../context/ProgressContext.jsx'
import { getDay, TOTAL_DAYS } from '../data/syllabus.js'
import { achievements } from '../data/achievements.js'
import { dayPath } from '../utils/routes.js'
const Bar = ({ value, label }) => <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100" aria-label={label}><div style={{ width: value + '%' }} /></div>
const Stat = ({ label, value, sub }) => <div className="card stat"><p className="muted">{label}</p><div className="big">{value}</div>{sub && <p className="muted">{sub}</p>}</div>
const score = (x) => x ? `${x.percent}% · Day ${x.day} ${x.level[0].toUpperCase() + x.level.slice(1)}` : 'No attempts yet'
export default function Dashboard() {
  const { user } = useAuth(); const { summary: s, loading, error, refresh } = useProgress()
  if (loading || (!s && !error)) return <div className="page-stub" role="status">Loading your progress…</div>
  if (error) return <div className="page-stub"><div className="alert" role="alert">{error}</div><br /><button className="btn" onClick={refresh}>Try again</button></div>
  const pct = Math.round((s.completedCount / TOTAL_DAYS) * 100); const cur = s.currentDay && getDay(s.currentDay)
  return (<div className="section"><div className="container">
    <h1>Welcome back, {user.username}</h1>
    <p className="lead">{s.completedCount === 0 ? 'Your journey starts with Day 1.' : cur ? `You are on Day ${s.currentDay}.` : 'You finished the whole course.'}</p>
    <div className="card" style={{ marginBottom: 18 }}>
      <h3>Current mission</h3>
      {cur ? <><p style={{ margin: '6px 0 16px' }}>Day {cur.day}: {cur.topic}. Pass any one level to complete the day.</p>
        <div className="actions-row" style={{ marginTop: 0 }}>
          <Link className="btn btn-primary" to={dayPath(cur.day)}>{s.completedCount === 0 ? 'Start Learning' : 'Continue Learning'}</Link>
          <Link className="btn" to="/compiler">Open Python Compiler</Link>
        </div></>
        : <><p style={{ margin: '6px 0 16px' }}>All 45 days complete. Revisit any day to practice.</p>
        <div className="actions-row" style={{ marginTop: 0 }}>
          <Link className="btn btn-primary" to="/roadmap">Open roadmap</Link>
          <Link className="btn" to="/compiler">Open Python Compiler</Link>
        </div></>}
    </div>
    <div className="card" style={{ marginBottom: 18 }}><h3>Overall progress</h3>
      <Bar value={pct} label="Course progress" /><p className="muted" style={{ marginTop: 8 }}>{s.completedCount} of {TOTAL_DAYS} days completed ({pct}%)</p></div>
    <div className="grid" style={{ marginBottom: 18 }}>
      <Stat label="Level" value={s.level} sub={`${s.xp} XP · ${s.xpPerLevel - s.xpIntoLevel} XP to next level`} />
      <Stat label="Learning streak" value={`${s.streak} ${s.streak === 1 ? 'day' : 'days'}`} sub={s.streak ? 'Keep it going today.' : 'Complete a challenge to start one.'} />
      <Stat label="Best score" value={s.best ? s.best.percent + '%' : '–'} sub={s.best ? score(s.best) : 'No attempts yet'} />
      <Stat label="Latest score" value={s.latest ? s.latest.percent + '%' : '–'} sub={score(s.latest)} />
    </div>
    <h2 style={{ fontSize: '1.3rem', margin: '32px 0 14px' }}>Achievements <Link to="/achievements" className="muted" style={{ fontSize: '.9rem', marginLeft: 10 }}>See all {achievements.length} →</Link></h2>
    <div className="badges">{achievements.slice(0, 4).map(a => { const on = a.earned(s); return (
      <div key={a.id} className={'card badge' + (on ? '' : ' off')}><div className="ic">{on ? a.icon : '🔒'}</div><h3>{a.name}</h3><p className="muted">{on ? 'Earned' : 'Locked'}</p></div>) })}</div>
  </div></div>)
}
