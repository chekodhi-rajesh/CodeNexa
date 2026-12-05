import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import { useProgress } from '../context/ProgressContext.jsx'
import { achievements, achievementGroups } from '../data/achievements.js'
const Bar = ({ value, label }) => <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100" aria-label={label}><div style={{ width: value + '%' }} /></div>
export default function Achievements() {
  const { summary: s, loading, error, refresh } = useProgress()
  const [board, setBoard] = useState(null); const [boardError, setBoardError] = useState('')
  useEffect(() => { api('/leaderboard').then(d => setBoard(d.leaderboard)).catch(e => setBoardError(e.message)) }, [])
  if (loading || (!s && !error)) return <div className="page-stub" role="status">Loading your achievements…</div>
  if (error) return <div className="page-stub"><div className="alert" role="alert">{error}</div><br /><button className="btn" onClick={refresh}>Try again</button></div>
  const earned = achievements.filter(a => a.earned(s)).length
  return (<div className="section"><div className="container">
    <h1>Achievements</h1><p className="lead">You have earned <strong>{earned}</strong> of {achievements.length} badges.</p>
    <Bar value={Math.round((earned / achievements.length) * 100)} label="Achievements earned" />
    {achievementGroups.map(g => (<div key={g} style={{ marginTop: 32 }}><h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>{g}</h2>
      <div className="ach-grid">{achievements.filter(a => a.group === g).map(a => { const on = a.earned(s), [cur, target] = a.progress(s)
        return (<div key={a.id} className={'card ach' + (on ? ' on' : '')}><div className="ic" aria-hidden="true">{on ? a.icon : '🔒'}</div>
          <h3>{a.name}</h3><p>{a.desc}</p>{on ? <p className="earned-tag">✓ Earned</p> : (<><Bar value={Math.round((cur / target) * 100)} label={a.name + ' progress'} /><p className="muted" style={{ marginTop: 6 }}>{cur} / {target}</p></>)}</div>) })}</div></div>))}
    <h2 style={{ fontSize: '1.2rem', margin: '40px 0 6px' }}>Top learners</h2>
    <p className="muted" style={{ marginBottom: 14 }}>Only learners who switched on "Show me on the leaderboard" in <Link to="/settings">Settings</Link> appear here. It is off by default.</p>
    {boardError ? <div className="alert" role="alert">{boardError}</div> : board === null ? <p className="muted" role="status">Loading…</p>
      : board.length === 0 ? <div className="card"><p>Nobody has joined the leaderboard yet.</p></div>
      : (<div className="tablewrap card" style={{ padding: 0 }}><table className="tests"><thead><tr><th>#</th><th>Learner</th><th>XP</th><th>Level</th><th>Days</th><th>Streak</th></tr></thead>
        <tbody>{board.map(r => <tr key={r.rank}><td>{r.rank}</td><td>{r.username}</td><td>{r.xp}</td><td>{r.level}</td><td>{r.completed}/45</td><td>{r.streak}</td></tr>)}</tbody></table></div>)}
  </div></div>)
}
