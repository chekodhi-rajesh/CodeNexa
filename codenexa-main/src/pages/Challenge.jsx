import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Stub from './Stub.jsx'
import { api } from '../api/client.js'
import { getDay } from '../data/syllabus.js'
import { parseDay, parseLevel, dayPath, lessonPath, resultPath } from '../utils/routes.js'
import { useProgress } from '../context/ProgressContext.jsx'
import { buildMistakes, saveResult } from '../utils/results.js'
import { Easy, Medium, Difficult } from '../components/challenge/Forms.jsx'

export default function Challenge() {
  const p = useParams(); const day = parseDay(p.day), level = parseLevel(p.level); const nav = useNavigate()
  const { summary, loading, isUnlocked, setSummary } = useProgress()
  const [data, setData] = useState(null); const [error, setError] = useState('')
  const [answers, setAnswers] = useState([]); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('')
  const slug = level?.slug
  useEffect(() => {
    if (!day || !slug || !summary || !isUnlocked(day)) return
    setData(null); setError(''); setMsg('')
    api(`/challenges/${day}/${slug}`).then(d => { setData(d); setAnswers(d.questions.map(q => slug === 'easy' ? null : slug === 'difficult' ? q.starter : '')) }).catch(e => setError(e.message))
  }, [day, slug, !!summary])   // eslint-disable-line

  if (!day || !level) return <Stub title="Challenge not found" />
  if (loading || !summary) return <div className="page-stub" role="status">Loading…</div>
  if (!isUnlocked(day)) return <div className="page-stub"><h1>🔒 Day {day} is locked</h1><p>Complete Day {day - 1} first.</p><Link className="btn" to={dayPath(day - 1)}>Go to Day {day - 1}</Link></div>
  if (error) return <div className="page-stub"><div className="alert" role="alert">{error}</div><p style={{ marginTop: 16 }}><Link className="btn" to={dayPath(day)}>Back to Day {day}</Link></p></div>
  if (!data) return <div className="page-stub" role="status">Loading questions…</div>

  async function submit() {
    setMsg('')
    if (slug === 'easy' && answers.some(a => a === null)) return setMsg('Answer every question before submitting.')
    setBusy(true)
    try {   // the server grades the answers and saves the score, XP and unlocking
      const g = await api(`/challenges/${day}/${slug}/grade`, { method: 'POST', body: { answers } })
      setSummary(g.summary)
      const payload = { day, level: slug, at: new Date().toISOString(),
        grade: { total: g.total, correct: g.correct, percent: g.percent, passMark: g.passMark, passed: g.passed },
        record: g.record, mistakes: buildMistakes(slug, data.questions, answers, g.results) }
      saveResult(day, slug, payload)
      nav(resultPath(day, slug), { state: payload })
    } catch (e) { setMsg(e.message); setBusy(false) }
  }
  const Form = { easy: Easy, medium: Medium, difficult: Difficult }[slug]
  const answered = answers.filter(a => a !== null && a !== '').length
  return (<div className="section"><div className="container lesson">
    <Link to={dayPath(day)} className="muted">← Day {day}</Link>
    <p className="muted" style={{ marginTop: 16 }}>Day {day}: {getDay(day).topic}</p>
    <h1>{level.title} challenge</h1>
    <p className="muted">{data.count} {slug === 'difficult' ? 'problem' : 'question'}{data.count > 1 ? 's' : ''} · Pass mark {level.pass} · Unlimited retries · <Link to={lessonPath(day)}>Review the lesson</Link></p>
    <div style={{ marginTop: 24 }}><Form qs={data.questions} answers={answers} setAnswers={setAnswers} /></div>
    {msg && <div className={'alert' + (slug === 'difficult' ? ' info' : '')} role="alert">{msg}</div>}
    <div className="actions-row">
      <button className="btn btn-primary" onClick={submit} disabled={busy}>{busy ? (slug === 'difficult' ? 'Running in the sandbox…' : 'Checking…') : slug === 'difficult' ? 'Run tests' : 'Submit answers'}</button>
      {slug !== 'difficult' && <span className="muted">{answered} of {data.count} answered</span>}
      {busy && slug === 'difficult' && <span className="muted" role="status">Your code runs in an isolated container with no network. This can take a few seconds.</span>}</div>
  </div></div>)
}
