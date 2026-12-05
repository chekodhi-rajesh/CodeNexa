import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CodeBlock from '../components/lesson/CodeBlock.jsx'
import CopyButton from '../components/CopyButton.jsx'
import InterviewNav from '../components/InterviewNav.jsx'
import { useInterview } from '../hooks/useInterview.js'
import { questions, interviewCategories, interviewLevels, searchQuestions } from '../data/interview.js'

function QuestionCard({ x, n, saved, onToggle }) {
  const [open, setOpen] = useState(false)
  return (<div className={'card iq' + (open ? ' open' : '')}>
    <div className="iq-head">
      <button className="iq-toggle" aria-expanded={open} onClick={() => setOpen(o => !o)}><span className="iq-n">{n}</span><span className="iq-q">{x.q}</span><span className="iq-caret" aria-hidden="true">{open ? '▾' : '▸'}</span></button>
      <button className={'iq-star' + (saved ? ' on' : '')} aria-pressed={saved} aria-label={saved ? 'Remove from saved questions' : 'Save this question'} onClick={() => onToggle(x.id, !saved)}>{saved ? '★' : '☆'}</button></div>
    <p className="tags iq-tags"><span className="tag">{x.cat}</span><span className={'tag lvl lvl-' + x.level}>{x.level}</span>{x.must && <span className="tag must">Must-know</span>}</p>
    {open && (<div className="iq-body"><p>{x.a}</p>{x.code && <><CodeBlock code={x.code} output={x.out} /><div className="actions-row" style={{ marginTop: 8 }}><CopyButton text={x.code} /></div></>}</div>)}</div>)
}
export default function InterviewBank() {
  const { data, error, toggleBookmark } = useInterview(); const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const cat = interviewCategories.some(c => c.name === params.get('cat')) ? params.get('cat') : 'All'
  const level = interviewLevels.includes(params.get('level')) ? params.get('level') : 'All'
  const filter = ['must', 'saved'].includes(params.get('filter')) ? params.get('filter') : 'All'
  const update = (key, value) => { const next = new URLSearchParams(params); value && value !== 'All' ? next.set(key, value) : next.delete(key); setParams(next, { replace: true }) }
  const saved = data?.state.bookmarks || []
  const results = searchQuestions(questions, query, cat, level, filter === 'saved' ? saved : null, filter === 'must')
  const chips = (label, options, value, key) => (<div className="chips" role="group" aria-label={label}>{['All', ...options].map(o => <button key={o} className={'tab' + (value === o ? ' on' : '')} aria-pressed={value === o} onClick={() => update(key, o)}>{o}</button>)}</div>)
  return (<div className="section"><div className="container lesson">
    <h1>Interview Preparation</h1><InterviewNav />
    <h2 className="lh" style={{ marginTop: 8 }}>Top {questions.length} Python interview questions</h2>
    <p className="lead">Short model answers, with a tested example where it helps. Start with the <strong>Must-know</strong> set, then save the ones you want to revise.</p>
    {error && <div className="alert" role="alert">{error}</div>}
    <label htmlFor="isearch" className="muted">Search questions and answers</label>
    <input id="isearch" type="search" className="codeinput" placeholder='Try "decorator", "GIL" or "list"' value={query} onChange={e => update('q', e.target.value)} />
    <p className="muted filter-label">Show</p>
    <div className="chips" role="group" aria-label="Which questions">{[['All', `All ${questions.length}`], ['must', `Must-know (${questions.filter(x => x.must).length})`], ['saved', `★ Saved (${saved.length})`]].map(([v, l]) => <button key={v} className={'tab' + (filter === v ? ' on' : '')} aria-pressed={filter === v} onClick={() => update('filter', v)}>{l}</button>)}</div>
    <p className="muted filter-label">Topic</p>{chips('Filter by topic', interviewCategories.map(c => c.name), cat, 'cat')}
    <p className="muted filter-label">Difficulty</p>{chips('Filter by difficulty', interviewLevels, level, 'level')}
    <p className="muted" role="status" aria-live="polite" style={{ margin: '18px 0 12px' }}>Showing {results.length} of {questions.length} questions</p>
    {results.length === 0 ? (<div className="card"><h3>No questions match</h3><p>{filter === 'saved' && !saved.length ? 'You have not saved any questions yet. Click the star on a question to save it.' : 'Try a different word, or clear the search and filters.'}</p>
      <p style={{ marginTop: 12 }}><button className="btn" onClick={() => setParams({}, { replace: true })}>Clear search and filters</button></p></div>)
      : results.map(x => <QuestionCard key={x.id} x={x} n={questions.indexOf(x) + 1} saved={saved.includes(x.id)} onToggle={toggleBookmark} />)}
  </div></div>)
}
