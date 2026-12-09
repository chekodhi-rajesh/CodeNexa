import { Link, useLocation, useParams } from 'react-router-dom'
import Stub from './Stub.jsx'
import CodeBlock from '../components/lesson/CodeBlock.jsx'
import { useProgress } from '../context/ProgressContext.jsx'
import { getDay, TOTAL_DAYS } from '../data/syllabus.js'
import { parseDay, parseLevel, dayPath, challengePath, lessonPath } from '../utils/routes.js'
import { loadResult, unlockStatus, dayLevelProgress } from '../utils/results.js'
import { levels } from '../data/levels.js'

function DifficultDetails({ m }) {
  return (<><p className="fb no">✗ {m.summary}</p>
    <div className="tablewrap"><table className="tests"><thead><tr><th>Test</th><th>Input</th><th>Expected</th><th>Your output</th></tr></thead><tbody>
      {m.tests.map(t => <tr key={t.n}><td>{t.hidden ? 'Hidden ' + t.n : t.n}</td>{t.hidden ? <td colSpan="3">{t.reason}</td>
        : <><td><pre>{t.input || '(none)'}</pre></td><td><pre>{t.expected}</pre></td><td><pre>{t.error || t.got || '(nothing printed)'}</pre></td></>}</tr>)}</tbody></table></div>
    <p className="muted">{m.why}</p></>)
}
const Stat = ({ label, value, sub }) => <div className="card stat"><p className="muted">{label}</p><div className="big">{value}</div>{sub && <p className="muted">{sub}</p>}</div>
export default function Result() {
  const p = useParams(); const day = parseDay(p.day), level = parseLevel(p.level); const loc = useLocation(); const { summary } = useProgress()
  if (!day || !level) return <Stub title="Result not found" />
  const r = loc.state?.day === day && loc.state?.level === level.slug ? loc.state : loadResult(day, level.slug)
  if (!r) {   // opened directly or after the browser session ended: show the saved totals instead
    const st = summary?.days?.[day]?.[level.slug]
    return (<div className="section"><div className="container lesson"><h1>Day {day} · {level.title} result</h1>
      <p className="lead">There is no recent attempt to show here.</p>
      {st && <p className="muted">Best {st.best}% · Latest {st.latest}% · {st.attempts} {st.attempts === 1 ? 'attempt' : 'attempts'}</p>}
      <div className="actions-row"><Link className="btn btn-primary" to={challengePath(day, level.slug)}>Take the {level.title} challenge</Link><Link className="btn" to={dayPath(day)}>Back to Day {day}</Link></div></div></div>)
  }
  const { grade: g, record: rec, mistakes } = r; const status = unlockStatus(rec, day)
  const dayStats = summary?.days?.[day] || {}
  const lvProgress = dayLevelProgress(dayStats, level.slug, g.passed)
  const others = levels.filter(l => l.slug !== level.slug)
  return (<div className="section"><div className="container lesson">
    <Link to={dayPath(day)} className="muted">← Day {day}</Link>
    <p className="muted" style={{ marginTop: 16 }}>Day {day}: {getDay(day).topic}</p>
    <h1>{level.title} result</h1>
    <div className={'card result ' + (g.passed ? 'pass' : 'retry')} role="status">
      <h2>{g.passed ? '✓ Passed' : 'Not passed yet. Try again!'}</h2>
      <p className="big">{g.correct} / {g.total} · {g.percent}%</p>
      <p className="muted">Pass mark {g.passMark}%{rec.isNewBest ? ' · 🏅 New best score!' : ''}</p></div>
    <div className={'card unlock ' + (lvProgress.allPassed ? 'ok' : status.ok ? 'ok' : '')} style={{ marginTop: 14 }}>
      <h3>Day {day} levels ({lvProgress.passedCount} / {lvProgress.totalLevels} passed)</h3>
      <p>
        {lvProgress.allPassed
          ? (day < TOTAL_DAYS ? `🎉 All 3 levels complete! You are ready for Day ${day + 1}.` : '🎉 All 3 levels of Day 45 complete!')
          : status.ok && day < TOTAL_DAYS
          ? `Day ${day + 1} is unlocked! Practice ${lvProgress.remainingLevels.map(l => l.title).join(' and ')} or jump to Day ${day + 1}.`
          : status.text}
      </p>
      <p className="muted" style={{ marginTop: 6 }}>
        {levels.map((l, i) => (
          <span key={l.slug}>
            {i > 0 && ' · '}
            {lvProgress.passedSlugs.includes(l.slug) ? `✓ ${l.title}` : `○ ${l.title}`}
          </span>
        ))}
      </p>
    </div>
    <div className="grid" style={{ margin: '14px 0' }}>
      <Stat label="Correct" value={g.correct} sub={`${g.total - g.correct} incorrect`} />
      <Stat label="Best score" value={rec.best + '%'} />
      <Stat label="Latest score" value={rec.latest + '%'} />
      <Stat label="Attempts" value={rec.attempts} sub={`at ${level.title}, Day ${day}`} />
      <Stat label="XP earned" value={'+' + rec.xpEarned} sub={rec.xpEarned ? 'First pass at this level!' : 'XP is awarded the first time you pass a level'} />
    </div>
    <h2 className="lh">{mistakes.length ? `Mistakes and explanations (${mistakes.length})` : 'No mistakes'}</h2>
    {mistakes.length === 0 && <p className="muted">Every answer was correct. Nice work!</p>}
    {mistakes.map(m => (<div key={m.n} className="card qcard"><span className="qnum">{m.tests ? 'Problem' : 'Question'} {m.n}</span><h3>{m.text}</h3>{m.code && <CodeBlock code={m.code} />}
      {m.tests ? <DifficultDetails m={m} /> : <><p className="fb no">✗ Your answer: <code>{m.yours}</code></p><p className="fb ok">✓ Correct answer: <code>{m.correct}</code></p><p className="muted">{m.why}</p></>}</div>))}
    <div className="actions-row">
      {!g.passed && <Link className="btn btn-primary" to={challengePath(day, level.slug)}>Retry</Link>}
      {g.passed && lvProgress.nextLevel && (
        <Link className="btn btn-primary" to={challengePath(day, lvProgress.nextLevel.slug)}>
          Next: {lvProgress.nextLevel.title} challenge →
        </Link>
      )}
      {status.ok && !lvProgress.allPassed && day < TOTAL_DAYS && (
        <Link className="btn btn-sm" to={dayPath(day + 1)}>Day {day + 1} →</Link>
      )}
      {g.passed && lvProgress.allPassed && day < TOTAL_DAYS && (
        <Link className="btn btn-primary" to={dayPath(day + 1)}>Go to Day {day + 1} →</Link>
      )}
      {g.passed && <Link className="btn" to={challengePath(day, level.slug)}>Practice again</Link>}
      <Link className="btn" to={dayPath(day)}>Back to Day {day}</Link>
      <Link className="btn" to={lessonPath(day)}>Review lesson</Link>
    </div>
    <p className="muted" style={{ marginTop: 20 }}>Practice other levels: {others.map((l, i) => <span key={l.slug}>{i > 0 && ' · '}<Link to={challengePath(day, l.slug)}>{l.title}</Link></span>)}</p>
  </div></div>)
}
