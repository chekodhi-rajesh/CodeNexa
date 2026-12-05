import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CodeBlock from '../components/lesson/CodeBlock.jsx'
import Stub from './Stub.jsx'
import { api } from '../api/client.js'
export default function CodingProblem() {
  const { id } = useParams()
  const [problem, setProblem] = useState(null); const [error, setError] = useState(''); const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false); const [result, setResult] = useState(null); const [notice, setNotice] = useState('')
  const [hint, setHint] = useState(false); const [solution, setSolution] = useState(null)
  useEffect(() => {
    setProblem(null); setError(''); setResult(null); setNotice(''); setHint(false); setSolution(null)
    api('/interview/coding/' + encodeURIComponent(id)).then(d => { setProblem(d.problem); setCode(d.problem.starter) }).catch(e => setError(e.message))
  }, [id])
  if (error) return <Stub title="Problem not found" />
  if (!problem) return <div className="page-stub" role="status">Loading…</div>
  const tab = (e) => { if (e.key !== 'Tab') return; e.preventDefault(); const t = e.target, s = t.selectionStart; setCode(t.value.slice(0, s) + '    ' + t.value.slice(t.selectionEnd)); requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 4 }) }
  async function run() {
    setBusy(true); setNotice(''); setResult(null)
    try { setResult(await api(`/interview/coding/${encodeURIComponent(id)}/run`, { method: 'POST', body: { code } })) }
    catch (e) { setNotice(e.message) } finally { setBusy(false) }
  }
  async function showSolution() {
    if (!window.confirm('Look at the solution? Try the hint first if you are stuck.')) return
    try { setSolution(await api(`/interview/coding/${encodeURIComponent(id)}/solution`)) } catch (e) { setNotice(e.message) }
  }
  return (<div className="section"><div className="container lesson">
    <Link to="/interview/coding" className="muted">← All problems</Link>
    <p className="tags" style={{ marginTop: 14 }}><span className={'tag lvl lvl-' + problem.level}>{problem.level}</span></p>
    <h1>{problem.title}</h1><p>{problem.prompt}</p>
    <label htmlFor="code" className="muted">Python editor</label>
    <textarea id="code" className="editor" rows="12" spellCheck="false" value={code} onKeyDown={tab} onChange={e => setCode(e.target.value)} />
    <h2 className="lh">Example tests</h2>
    <div className="tablewrap"><table className="tests"><thead><tr><th>Input</th><th>Expected output</th></tr></thead><tbody>{problem.visible.map((t, k) => <tr key={k}><td><pre>{t.input || '(no input)'}</pre></td><td><pre>{t.expected}</pre></td></tr>)}</tbody></table></div>
    <p className="muted">+ {problem.hidden} hidden test{problem.hidden > 1 ? 's' : ''} are used when you run your code.</p>
    <div className="actions-row"><button className="btn btn-primary" onClick={run} disabled={busy}>{busy ? 'Running in the sandbox…' : 'Run tests'}</button>
      <button className="btn" onClick={() => setHint(h => !h)}>{hint ? 'Hide hint' : 'Show hint'}</button><button className="btn" onClick={showSolution}>Show solution</button></div>
    {hint && <div className="alert info" role="note"><strong>Hint:</strong> {problem.hint}</div>}
    {notice && <div className="alert info" role="alert">{notice}</div>}
    {result && (<div className={'card result ' + (result.correct ? 'pass' : 'retry')} role="status" style={{ marginTop: 18 }}>
      <h2>{result.correct ? '✓ Solved! All tests passed' : `${result.passedTests} of ${result.totalTests} tests passed`}</h2>
      <div className="tablewrap"><table className="tests"><thead><tr><th>Test</th><th>Result</th><th>Details</th></tr></thead><tbody>{result.tests.map(t => (
        <tr key={t.n}><td>{t.hidden ? 'Hidden ' + t.n : t.n}</td><td>{t.passed ? '✓ Passed' : '✗ ' + t.reason}</td>
          <td>{!t.passed && !t.hidden ? <pre>{`Input: ${t.input || '(none)'}\nExpected: ${t.expected}\nYours: ${t.error || t.got || '(nothing printed)'}`}</pre> : ''}</td></tr>))}</tbody></table></div></div>)}
    {solution && (<div style={{ marginTop: 18 }}><h2 className="lh">Solution</h2><CodeBlock code={solution.solution} /><p>{solution.explain}</p></div>)}
  </div></div>)
}
