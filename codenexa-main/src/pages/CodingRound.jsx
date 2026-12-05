import { Link } from 'react-router-dom'
import InterviewNav from '../components/InterviewNav.jsx'
import { useInterview } from '../hooks/useInterview.js'
import { interviewLevels } from '../data/interview.js'
export default function CodingRound() {
  const { data, error, refresh } = useInterview()
  if (!data && !error) return <div className="page-stub" role="status">Loading…</div>
  if (error && !data) return <div className="page-stub"><div className="alert" role="alert">{error}</div><br /><button className="btn" onClick={refresh}>Try again</button></div>
  const progress = data.state.coding, solved = data.coding.filter(p => progress[p.id]?.solved).length
  return (<div className="section"><div className="container lesson"><h1>Interview Preparation</h1><InterviewNav />
    <h2 className="lh" style={{ marginTop: 8 }}>Coding round</h2>
    <p className="lead">Classic interview problems. Your code runs in a secure sandbox against hidden tests, just like an online assessment. You have solved <strong>{solved}</strong> of {data.coding.length}.</p>
    {interviewLevels.map(l => (<div key={l} style={{ marginBottom: 28 }}><h3 style={{ marginBottom: 10 }}>{l}</h3>
      <div className="lib-grid">{data.coding.filter(p => p.level === l).map(p => { const pr = progress[p.id]
        return (<Link key={p.id} to={'/interview/coding/' + p.id} className="card fn-card"><span className="fname">{pr?.solved ? '✓ ' : ''}{p.title}</span>
          <span className="tags"><span className={'tag lvl lvl-' + p.level}>{p.level}</span>{pr && <span className="tag">{pr.attempts} {pr.attempts === 1 ? 'attempt' : 'attempts'}</span>}{pr?.solved && <span className="tag must">Solved</span>}</span></Link>) })}</div></div>))}
  </div></div>)
}
