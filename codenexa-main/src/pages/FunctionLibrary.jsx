import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import CodeBlock from '../components/lesson/CodeBlock.jsx'
import Modal from '../components/Modal.jsx'
import CopyButton from '../components/CopyButton.jsx'
import { functions, categories, levels } from '../data/functions.js'
import { searchFunctions } from '../utils/search.js'
import { lessonPath } from '../utils/routes.js'

function Practice({ q }) {
  const [show, setShow] = useState(false)
  return (<div className="card qcard"><h3>Practice question</h3><p style={{ margin: '6px 0 12px' }}>{q[0]}</p>
    {show ? <CodeBlock code={q[1]} /> : <button className="btn" onClick={() => setShow(true)}>Show answer</button>}</div>)
}
function Details({ fn, onClose }) {
  return (<Modal title={fn.name + '()'} onClose={onClose} wide>
    <p className="tags"><span className="tag">{fn.cat}</span><span className={'tag lvl lvl-' + fn.level}>{fn.level}</span></p>
    <h3 className="lh">Syntax</h3><CodeBlock code={fn.syntax} />
    <h3 className="lh">What it does</h3><p>{fn.what}</p>
    <h3 className="lh">Why it is used</h3><p>{fn.why}</p>
    <h3 className="lh">When to use it</h3><p>{fn.when}</p>
    <h3 className="lh">Example</h3><CodeBlock code={fn.code} output={fn.out} />
    <div className="actions-row" style={{ marginTop: 8 }}><CopyButton text={fn.code} />
      {fn.day && <Link className="btn" to={lessonPath(fn.day)} onClick={onClose}>Learn it in Day {fn.day} →</Link>}</div>
    {fn.q && <div style={{ marginTop: 18 }}><Practice q={fn.q} /></div>}
    <div className="actions-row"><button className="btn btn-primary" onClick={onClose}>Close</button></div></Modal>)
}
const Chips = ({ label, options, value, onPick }) => (<div className="chips" role="group" aria-label={label}>
  {['All', ...options].map(o => <button key={o} className={'tab' + (value === o ? ' on' : '')} aria-pressed={value === o} onClick={() => onPick(o)}>{o}</button>)}</div>)

export default function FunctionLibrary() {
  const [params, setParams] = useSearchParams(); const [open, setOpen] = useState(null)
  const query = params.get('q') || ''
  const cat = categories.includes(params.get('cat')) ? params.get('cat') : 'All'
  const level = levels.includes(params.get('level')) ? params.get('level') : 'All'
  const update = (key, value) => { const next = new URLSearchParams(params); value && value !== 'All' ? next.set(key, value) : next.delete(key); setParams(next, { replace: true }) }
  const results = searchFunctions(functions, query, cat, level)
  return (<div className="section"><div className="container">
    <h1>Python Function Library</h1>
    <p className="lead"><strong>{functions.length}</strong> built-in functions and methods, each with an example and its output. Click a card for the full explanation.</p>
    <label htmlFor="fsearch" className="muted">Search by function name or category</label>
    <input id="fsearch" type="search" className="codeinput" placeholder='Try "upper", "sort", "set" or "File"' value={query} onChange={e => update('q', e.target.value)} />
    <p className="muted filter-label">Category</p><Chips label="Filter by category" options={categories} value={cat} onPick={v => update('cat', v)} />
    <p className="muted filter-label">Difficulty</p><Chips label="Filter by difficulty" options={levels} value={level} onPick={v => update('level', v)} />
    <p className="muted" role="status" aria-live="polite" style={{ margin: '18px 0 12px' }}>Showing {results.length} of {functions.length} entries</p>
    {results.length === 0 ? (<div className="card"><h3>No functions match "{query}"</h3><p>Try a different word, or clear the search and filters.</p>
      <p style={{ marginTop: 12 }}><button className="btn" onClick={() => setParams({}, { replace: true })}>Clear search and filters</button></p></div>)
      : (<div className="lib-grid">{results.map(fn => (
        <button key={fn.name} className="card fn-card" onClick={() => setOpen(fn)} aria-label={`${fn.name}(): ${fn.what}`}>
          <span className="fname">{fn.name}()</span>
          <span className="tags"><span className="tag">{fn.cat}</span><span className={'tag lvl lvl-' + fn.level}>{fn.level}</span></span>
          <span className="muted">{fn.what}</span></button>))}</div>)}
    {open && <Details fn={open} onClose={() => setOpen(null)} />}
  </div></div>)
}
