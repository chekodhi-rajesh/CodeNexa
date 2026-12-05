import { useEffect, useState } from 'react'
import CodeBlock from '../components/lesson/CodeBlock.jsx'
import InterviewNav from '../components/InterviewNav.jsx'
import { useInterview } from '../hooks/useInterview.js'
import { questions, interviewCategories, interviewLevels } from '../data/interview.js'
import { pickQuestions, summarizeRatings, categoryPercent, formatClock } from '../utils/mock.js'
const SECONDS = 120
const RATINGS = [[0, '❌ Missed it', 'rate-0'], [1, '🟡 Partly', 'rate-1'], [2, '✅ Nailed it', 'rate-2']]
export default function MockInterview() {
  const { data, saveMock } = useInterview()
  const [cfg, setCfg] = useState({ category: 'All', level: 'All', count: 10, mustOnly: false, timer: false })
  const [session, setSession] = useState(null); const [done, setDone] = useState(null); const [seconds, setSeconds] = useState(SECONDS); const [msg, setMsg] = useState('')
  const running = Boolean(session), waiting = running && cfg.timer && !session.revealed
  useEffect(() => {
    if (!waiting) return
    const id = setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000); return () => clearInterval(id)
  }, [waiting, session?.index])
  function start() {
    const list = pickQuestions(questions, cfg)
    if (!list.length) return setMsg('No questions match these choices. Try All topics or All levels.')
    setMsg(''); setDone(null); setSeconds(SECONDS); setSession({ list, index: 0, results: [], revealed: false, notes: '' })
  }
  async function rate(rating) {
    const q = session.list[session.index]; const results = [...session.results, { id: q.id, cat: q.cat, rating, q: q.q, a: q.a, code: q.code, out: q.out }]
    if (session.index + 1 < session.list.length) { setSession({ ...session, index: session.index + 1, results, revealed: false, notes: '' }); setSeconds(SECONDS); return }
    setSession(null); setDone({ summary: summarizeRatings(results), results, saved: null })
    try {
      await saveMock({ category: cfg.category === 'All' ? 'All categories' : cfg.category, level: cfg.level, results: results.map(({ id, cat, rating }) => ({ id, cat, rating })) })
      setDone(d => d && { ...d, saved: { ok: true, text: 'Saved to your mock interview history.' } })
    } catch (e) { setDone(d => d && { ...d, saved: { ok: false, text: 'Your result is shown here but could not be saved: ' + e.message } }) }
  }
  const history = (data?.state.mocks || []).slice(-5).reverse()
  if (running) {
    const q = session.list[session.index], n = session.list.length, pct = Math.round((session.index / n) * 100)
    return (<div className="section"><div className="container lesson"><h1>Mock interview</h1>
      <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label="Mock interview progress"><div style={{ width: pct + '%' }} /></div>
      <p className="muted" style={{ margin: '8px 0 16px' }}>Question {session.index + 1} of {n} · {q.cat} · {q.level}{cfg.timer && <> · <strong className={seconds === 0 ? 'time-up' : ''} role="timer">{seconds === 0 ? 'Time is up' : formatClock(seconds)}</strong></>}</p>
      <div className="card"><h2 style={{ fontSize: '1.3rem' }}>{q.q}</h2>
        <label htmlFor="notes" className="muted" style={{ display: 'block', marginTop: 16 }}>Answer out loud, or type your notes here (they are not saved)</label>
        <textarea id="notes" className="editor" rows="5" value={session.notes} onChange={e => setSession({ ...session, notes: e.target.value })} placeholder="Explain it as you would to an interviewer…" />
        {!session.revealed ? <div className="actions-row"><button className="btn btn-primary" onClick={() => setSession({ ...session, revealed: true })}>Show model answer</button></div>
          : (<><h3 className="lh">Model answer</h3><p>{q.a}</p>{q.code && <CodeBlock code={q.code} output={q.out} />}
            <h3 className="lh">How did you do? Be honest, it is for you.</h3>
            <div className="actions-row">{RATINGS.map(([r, label, cls]) => <button key={r} className={'btn ' + cls} onClick={() => rate(r)}>{label}</button>)}</div></>)}</div>
      <p className="muted" style={{ marginTop: 14 }}><button className="btn" onClick={() => { setSession(null); setMsg('Mock interview stopped. Nothing was saved.') }}>End without saving</button></p></div></div>)
  }
  if (done) {
    const s = done.summary, review = done.results.filter(r => r.rating < 2)
    return (<div className="section"><div className="container lesson"><h1>Mock interview result</h1>
      <div className={'card result ' + (s.percent >= 70 ? 'pass' : 'retry')} role="status"><h2>{s.percent >= 70 ? '✓ Interview ready' : 'Keep practising'}</h2><p className="big">{s.percent}%</p>
        <p className="muted">{s.nailed} nailed · {s.partly} partly · {s.missed} missed, out of {s.total}. This score is based on your own ratings.</p></div>
      {done.saved && <p role="status" className={'form-msg ' + (done.saved.ok ? 'ok' : 'bad')}>{done.saved.text}</p>}
      <h2 className="lh">By topic</h2>
      <div className="tablewrap card" style={{ padding: 0 }}><table className="tests"><thead><tr><th>Topic</th><th>Questions</th><th>Score</th></tr></thead>
        <tbody>{Object.entries(s.byCategory).map(([c, v]) => <tr key={c}><td>{c}</td><td>{v.total}</td><td>{categoryPercent(v)}%</td></tr>)}</tbody></table></div>
      <h2 className="lh">{review.length ? `Review these ${review.length}` : 'Nothing to review. Great job!'}</h2>
      {review.map(r => (<details key={r.id} className="card iq"><summary><strong>{r.q}</strong> <span className="muted">{r.rating === 1 ? '🟡 partly' : '❌ missed'}</span></summary>
        <div className="iq-body"><p>{r.a}</p>{r.code && <CodeBlock code={r.code} output={r.out} />}</div></details>))}
      <div className="actions-row"><button className="btn btn-primary" onClick={start}>Practise again</button><button className="btn" onClick={() => setDone(null)}>Back to setup</button></div></div></div>)
  }
  return (<div className="section"><div className="container lesson"><h1>Interview Preparation</h1><InterviewNav />
    <h2 className="lh" style={{ marginTop: 8 }}>Mock interview</h2>
    <p className="lead">You get random questions one at a time. Answer first, then reveal the model answer and rate yourself. It is a practice tool, so your score is only as honest as your ratings.</p>
    <section className="card setting">
      <div className="field"><label htmlFor="mcat">Topic</label><select id="mcat" className="codeinput" value={cfg.category} onChange={e => setCfg({ ...cfg, category: e.target.value })}><option value="All">All topics</option>{interviewCategories.map(c => <option key={c.key} value={c.name}>{c.name}</option>)}</select></div>
      <div className="field"><label htmlFor="mlevel">Difficulty</label><select id="mlevel" className="codeinput" value={cfg.level} onChange={e => setCfg({ ...cfg, level: e.target.value })}><option value="All">All levels</option>{interviewLevels.map(l => <option key={l} value={l}>{l}</option>)}</select></div>
      <div className="field"><label htmlFor="mcount">Number of questions</label><select id="mcount" className="codeinput" value={cfg.count} onChange={e => setCfg({ ...cfg, count: Number(e.target.value) })}>{[5, 10, 15, 20].map(n => <option key={n} value={n}>{n}</option>)}</select></div>
      <label className="check"><input type="checkbox" checked={cfg.mustOnly} onChange={e => setCfg({ ...cfg, mustOnly: e.target.checked })} /> Only the Must-know questions</label>
      <label className="check"><input type="checkbox" checked={cfg.timer} onChange={e => setCfg({ ...cfg, timer: e.target.checked })} /> Show a 2 minute timer for each question (it never stops you)</label>
      <button className="btn btn-primary" onClick={start}>Start mock interview</button>{msg && <p role="status" className="form-msg bad">{msg}</p>}</section>
    <h2 className="lh">Your last mock interviews</h2>
    {!history.length ? <p className="muted">None yet. Finish one and it will appear here.</p> : (<div className="tablewrap card" style={{ padding: 0 }}><table className="tests"><thead><tr><th>Date</th><th>Topic</th><th>Level</th><th>Questions</th><th>Score</th></tr></thead>
      <tbody>{history.map(m => <tr key={m.at}><td>{new Date(m.at).toLocaleDateString()}</td><td>{m.category}</td><td>{m.level}</td><td>{m.total}</td><td>{m.percent}%</td></tr>)}</tbody></table></div>)}
  </div></div>)
}
