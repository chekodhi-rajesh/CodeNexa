import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Stub from './Stub.jsx'
import { getDay, TOTAL_DAYS } from '../data/syllabus.js'
import { getLesson } from '../data/lessons/index.js'
import { parseDay, dayPath, lessonPath } from '../utils/routes.js'
import { useProgress } from '../context/ProgressContext.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { Notes, Steps, Visual, Interactive, Practice } from '../components/lesson/Views.jsx'

const STYLES = [['notes', 'Simple Notes', Notes], ['steps', 'Step-by-Step', Steps], ['visual', 'Visual Learning', Visual], ['interactive', 'Interactive Learning', Interactive]]
const KEY = 'codenexa.lessonStyle'
const loadStyle = () => { try { const s = localStorage.getItem(KEY); return STYLES.some(x => x[0] === s) ? s : 'notes' } catch { return 'notes' } }

export default function LessonPage() {
  const day = parseDay(useParams().day); const { summary: s, loading, error, isUnlocked } = useProgress()
  const [style, setStyle] = useState(loadStyle); const { save } = useSettings() || {}
  if (!day) return <Stub title="Lesson not found" />
  if (loading || (!s && !error)) return <div className="page-stub" role="status">Loading…</div>
  if (error) return <div className="page-stub"><div className="alert" role="alert">{error}</div></div>
  if (!isUnlocked(day)) return <div className="page-stub"><h1>🔒 Day {day} is locked</h1><p>Complete Day {day - 1} first.</p><Link className="btn" to={dayPath(day - 1)}>Go to Day {day - 1}</Link></div>
  const d = getDay(day), lesson = getLesson(day)
  const pick = (k) => { setStyle(k); save?.({ lessonStyle: k }).catch(() => {}); try { localStorage.setItem(KEY, k) } catch { /* private mode: keep in memory only */ } }
  const View = STYLES.find(x => x[0] === style)[2]
  return (<div className="section"><div className="container lesson">
    <Link to={dayPath(day)} className="muted">← Day {day}</Link>
    <p className="muted" style={{ marginTop: 16 }}>{d.group}</p><h1>Day {day}: {d.topic}</h1>
    {lesson ? (<>
      <div className="tabs" role="tablist" aria-label="Explanation style">{STYLES.map(([k, name]) =>
        <button key={k} role="tab" id={'tab-' + k} aria-selected={style === k} aria-controls="lesson-panel" className={'tab' + (style === k ? ' on' : '')} onClick={() => pick(k)}>{name}</button>)}</div>
      <div id="lesson-panel" role="tabpanel" aria-labelledby={'tab-' + style}><View l={lesson} /><Practice key={day} tasks={lesson.practice} /></div>
    </>) : (<div className="card" style={{ marginTop: 24 }}><h3>Lesson content coming soon</h3>
      <p>The full lesson for this day has not been added yet. Here is what it will cover:</p><ul className="objectives">{d.objectives.map(o => <li key={o}>{o}</li>)}</ul></div>)}
    <div className="card" style={{ marginTop: 40 }}><h3>Ready to test yourself?</h3><p style={{ margin: '6px 0 14px' }}>Pick Easy, Medium or Difficult for Day {day}.</p>
      <div className="actions-row" style={{ marginTop: 0 }}>
        <Link className="btn btn-primary" to={dayPath(day)}>Choose a challenge</Link>
        <Link className="btn" to="/compiler" state={lesson?.examples?.[0]?.[0] ? { code: lesson.examples[0][0], stdin: '' } : undefined}>Practice in Python Compiler</Link>
      </div></div>
    <div className="daynav">{day > 1 ? <Link className="btn" to={lessonPath(day - 1)}>← Lesson {day - 1}</Link> : <span />}
      {day < TOTAL_DAYS && <Link className="btn" to={lessonPath(day + 1)}>Lesson {day + 1} →</Link>}</div>
  </div></div>)
}
