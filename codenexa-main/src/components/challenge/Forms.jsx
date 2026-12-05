import CodeBlock from '../lesson/CodeBlock.jsx'
const Feedback = ({ r, shown }) => r && (<p role="status" className={'fb ' + (r.correct ? 'ok' : 'no')}>
  {r.correct ? '✓ Correct. ' : '✗ Not correct. '}{!r.correct && shown && <>Answer: <code>{shown}</code>. </>}{r.why}</p>)

export function Easy({ qs, answers, setAnswers, result }) {
  return qs.map((q, i) => (<fieldset key={i} className="card qcard" disabled={!!result}>
    <legend className="qnum">Question {i + 1} of {qs.length}</legend><h3>{q.q}</h3>{q.code && <CodeBlock code={q.code} />}
    <div className="choices">{q.choices.map((c, j) => { const r = result?.results[i]
      const cls = 'choice' + (answers[i] === j ? ' picked' : '') + (r && j === r.correctAnswer ? ' right' : r && answers[i] === j ? ' wrong' : '')
      return <label key={j} className={cls}><input type="radio" name={'q' + i} checked={answers[i] === j} onChange={() => setAnswers(answers.map((a, k) => k === i ? j : a))} /> {c}</label> })}</div>
    <Feedback r={result?.results[i]} shown={result && q.choices[result.results[i].correctAnswer]} /></fieldset>))
}

export function Medium({ qs, answers, setAnswers, result }) {
  return qs.map((q, i) => (<div key={i} className="card qcard"><span className="qnum">Question {i + 1} of {qs.length}</span><h3>{q.task}</h3>
    {q.pre && <CodeBlock code={q.pre} />}
    <label htmlFor={'m' + i} className="muted">Your Python:</label>
    <input id={'m' + i} className="codeinput" spellCheck="false" autoComplete="off" disabled={!!result} value={answers[i]}
      onChange={e => setAnswers(answers.map((a, k) => k === i ? e.target.value : a))} />
    <Feedback r={result?.results[i]} shown={result?.results[i].correctAnswer} /></div>))
}

export function Difficult({ qs, answers, setAnswers }) {
  const tab = (e, i) => { if (e.key !== 'Tab') return; e.preventDefault()   // Tab indents instead of leaving the editor
    const t = e.target, s = t.selectionStart, v = t.value.slice(0, s) + '    ' + t.value.slice(t.selectionEnd)
    setAnswers(answers.map((a, k) => k === i ? v : a)); requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 4 }) }
  return qs.map((q, i) => (<div key={i} className="card qcard"><span className="qnum">Problem {i + 1} of {qs.length}</span><h3>{q.title}</h3><p>{q.prompt}</p>
    <label htmlFor={'d' + i} className="muted">Python editor</label>
    <textarea id={'d' + i} className="editor" rows="9" spellCheck="false" value={answers[i]} onKeyDown={e => tab(e, i)}
      onChange={e => setAnswers(answers.map((a, k) => k === i ? e.target.value : a))} />
    <h4 style={{ margin: '14px 0 6px' }}>Test cases</h4>
    <div className="tablewrap"><table className="tests"><thead><tr><th>Input</th><th>Expected output</th></tr></thead><tbody>
      {q.visible.map((t, k) => <tr key={k}><td><pre>{t.input || '(no input)'}</pre></td><td><pre>{t.expected}</pre></td></tr>)}</tbody></table></div>
    {q.hidden > 0 && <p className="muted">+ {q.hidden} hidden test{q.hidden > 1 ? 's' : ''} used when you submit.</p>}</div>))
}

export function Summary({ result, passMark }) {
  return (<div className={'card result ' + (result.passed ? 'pass' : 'retry')} role="status">
    <h2>{result.passed ? '✓ Passed' : 'Not passed yet. Try again!'}</h2>
    <p className="big">{result.correct} / {result.total} correct · {result.percent}%</p>
    <p className="muted">Pass mark: {passMark}%. You can retry as many times as you like.</p></div>)
}
