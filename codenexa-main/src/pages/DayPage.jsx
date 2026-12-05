import { Link, useParams } from 'react-router-dom'
import Card from '../components/Card.jsx'
import Stub from './Stub.jsx'
import { getDay, TOTAL_DAYS } from '../data/syllabus.js'
import { levels } from '../data/levels.js'
import { parseDay, lessonPath, challengePath, dayPath } from '../utils/routes.js'
import { dayLevelProgress } from '../utils/results.js'
import { useProgress } from '../context/ProgressContext.jsx'
export default function DayPage() {
  const day = parseDay(useParams().day); const { summary: s, loading, error, isUnlocked } = useProgress()
  if (!day) return <Stub title="Day not found" />
  if (loading || (!s && !error)) return <div className="page-stub" role="status">Loading…</div>
  if (error) return <div className="page-stub"><div className="alert" role="alert">{error}</div></div>
  const d = getDay(day)
  if (!isUnlocked(day)) return (<div className="page-stub"><h1>🔒 Day {day} is locked</h1>
    <p>Complete Day {day - 1} to unlock it. Pass any one difficulty level to finish a day.</p><Link className="btn btn-primary" to={dayPath(day - 1)}>Go to Day {day - 1}</Link></div>)
  const done = s.completedDays.includes(day); const stats = s.days[day] || {}
  const lvProgress = dayLevelProgress(stats)
  return (<div className="section"><div className="container">
    <Link to="/roadmap" className="muted">← Back to roadmap</Link>
    <p className="muted" style={{ marginTop: 16 }}>{d.group}{done && ' · ✓ Completed'}</p>
    <h1>Day {d.day}: {d.topic}</h1>
    <h2 style={{ fontSize: '1.2rem', margin: '24px 0 8px' }}>What you will learn</h2>
    <ul className="objectives">{d.objectives.map(o => <li key={o}>{o}</li>)}</ul>
    <Link className="btn btn-primary" to={lessonPath(day)}>View Lesson</Link>
    <div className="levels" style={{ marginTop: 56 }}>
      <h2>Choose your challenge</h2>
      <p className="lead">
        {lvProgress.allPassed
          ? `All 3 levels passed (${lvProgress.passedCount}/${lvProgress.totalLevels})! Practice any level or continue to the next day.`
          : `Complete all 3 levels (${lvProgress.passedCount}/${lvProgress.totalLevels} passed) before moving to the next day.`}
      </p>
      <div className="grid">{levels.map(l => { const st = stats[l.slug]; return (
        <Link key={l.slug} to={challengePath(day, l.slug)} className="card-link" aria-label={`Day ${day} ${l.title} challenge`}>
          <Card className={l.cls} title={`${l.title}${st?.passed ? ' ✓' : ''}`}>{l.text}<br /><span className="pass">Pass mark: {l.pass}</span>
            {st && <><br /><span className="muted">Best {st.best}% · Latest {st.latest}% · {st.attempts} {st.attempts === 1 ? 'attempt' : 'attempts'}</span></>}</Card></Link>) })}</div>
    </div>
    <div className="daynav">{day > 1 ? <Link className="btn" to={dayPath(day - 1)}>← Day {day - 1}</Link> : <span />}
      {day < TOTAL_DAYS && (lvProgress.allPassed
        ? <Link className="btn btn-primary" to={dayPath(day + 1)}>Day {day + 1} →</Link>
        : <Link className="btn btn-primary" to={challengePath(day, lvProgress.nextLevel.slug)}>Continue: {lvProgress.nextLevel.title} →</Link>)}
    </div>
  </div></div>)
}
