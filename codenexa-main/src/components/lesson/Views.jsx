import { useState } from 'react'
import CodeBlock from './CodeBlock.jsx'
const H = ({ children }) => <h2 className="lh">{children}</h2>
const Examples = ({ l }) => l.examples.map(([c, o], i) => <CodeBlock key={i} code={c} output={o} />)
const Uses = ({ l }) => <><H>Where it is used</H><ul className="objectives">{l.uses.map(u => <li key={u}>{u}</li>)}</ul></>

export const Notes = ({ l }) => (<>
  <H>Introduction</H><p>{l.intro}</p>
  <H>Simple definitions</H><dl className="defs">{l.defs.map(([t, m]) => <div key={t}><dt>{t}</dt><dd>{m}</dd></div>)}</dl>
  <H>Syntax</H>{l.syntax.map(s => <CodeBlock key={s} code={s} />)}
  <H>Examples and outputs</H><Examples l={l} /><Uses l={l} /></>)

export const Steps = ({ l }) => (<>
  <H>Introduction</H><p>{l.intro}</p>
  <H>Step by step</H>
  <ol className="steps">{l.steps.map(([t, x, c]) => <li key={t}><b>{t}</b><p>{x}</p>{c && <CodeBlock code={c} />}</li>)}</ol>
  <H>See it in action</H><Examples l={l} /><Uses l={l} /></>)

export const Visual = ({ l }) => (<>
  <H>Introduction</H><p>{l.intro}</p>
  <H>How it flows</H>
  <ol className="flow" aria-label="Flowchart">{l.flow.map(n => <li key={n} className={n.endsWith('?') ? 'node decision' : 'node'}>{n}</li>)}</ol>
  {l.boxes && <><H>What Python keeps in memory</H>
    <div className="boxes">{l.boxes.map(([n, v]) => <div className="mem" key={n}><span>{n}</span><b>{v}</b></div>)}</div></>}
  <H>Code → output</H><Examples l={l} /><Uses l={l} /></>)

function Predict({ code, output }) {
  const [show, setShow] = useState(false)
  return (<div className="cb"><pre className="codeblock"><code>{code}</code></pre>
    {show ? <pre className="out" aria-live="polite">{output}</pre> : <button className="btn" onClick={() => setShow(true)}>Reveal output</button>}</div>)
}
function Quick({ q: [text, choices, ans, why] }) {
  const [pick, setPick] = useState(null)
  return (<div className="card qcard"><h3>{text}</h3>
    <div className="choices">{choices.map((c, i) => <button key={c} disabled={pick !== null}
      className={'choice' + (pick !== null && i === ans ? ' right' : pick === i ? ' wrong' : '')} onClick={() => setPick(i)}>{c}</button>)}</div>
    {pick !== null && <p role="status" className="muted">{pick === ans ? '✓ Correct. ' : '✗ Not quite. '}{why}</p>}
    {pick !== null && <button className="btn" onClick={() => setPick(null)}>Try again</button>}</div>)
}
export const Interactive = ({ l }) => (<>
  <H>Introduction</H><p>{l.intro}</p>
  <H>Predict the output</H><p className="muted">Read the code, guess the result, then reveal it.</p>
  {l.examples.map(([c, o], i) => <Predict key={i} code={c} output={o} />)}
  <H>Quick check</H><p className="muted">Practice only. These questions do not change your score or XP.</p>
  {l.quick.map(q => <Quick key={q[0]} q={q} />)}</>)

export function Practice({ tasks }) {
  const [done, setDone] = useState({})
  return (<><H>Practice tasks</H><ul className="tasks">{tasks.map(t => <li key={t}><label>
    <input type="checkbox" checked={!!done[t]} onChange={() => setDone({ ...done, [t]: !done[t] })} /> <span className={done[t] ? 'ticked' : ''}>{t}</span></label></li>)}</ul></>)
}
