import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import LogoutPopover from './LogoutPopover.jsx'
export default function Navbar() {
  const { user, logout } = useAuth(); const nav = useNavigate()
  const [confirming, setConfirming] = useState(false); const [busy, setBusy] = useState(false); const logoutButton = useRef(null)
  async function confirmLogout() {   // only runs after "Yes, Logout"
    setBusy(true)
    try { await logout(); setConfirming(false); nav('/login', { replace: true }) } finally { setBusy(false) }
  }
  return (<header className="nav"><div className="container">
    <Link to="/" className="logo">Code<span>Nexa</span></Link>
    <nav aria-label="Main"><ul>
      {user && <li><Link to="/dashboard">Dashboard</Link></li>}
      <li><Link to="/roadmap">Roadmap</Link></li><li><Link to="/library">Function Library</Link></li><li><Link to="/compiler">Compiler</Link></li><li><Link to="/interview">Interview</Link></li>
      <li><Link to="/achievements">Achievements</Link></li></ul></nav>
    <div className="actions">{user ? (<><Link className="btn" to="/profile">{user.username}</Link>
      <button ref={logoutButton} className="btn btn-primary" aria-haspopup="dialog" aria-expanded={confirming} onClick={() => setConfirming(true)}>Log out</button></>)
      : (<><Link className="btn" to="/login">Log in</Link><Link className="btn btn-primary" to="/register">Sign up</Link></>)}</div>
    {confirming && <LogoutPopover anchorRef={logoutButton} busy={busy} onCancel={() => setConfirming(false)} onConfirm={confirmLogout} />}
  </div></header>)
}
