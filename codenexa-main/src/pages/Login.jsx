import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Field from '../components/Field.jsx'
import { validateLogin } from '../utils/validate.js'
export default function Login() {
  const { user, login } = useAuth(); const nav = useNavigate(); const loc = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({}); const [formError, setFormError] = useState(''); const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/dashboard" replace />
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  async function submit(e) {
    e.preventDefault(); setFormError('')
    const v = validateLogin(form); setErrors(v); if (Object.keys(v).length) return
    setBusy(true)
    try { await login(form); nav(loc.state?.from || '/dashboard', { replace: true }) }
    catch (err) { setFormError(err.message) } finally { setBusy(false) }
  }
  return (<div className="auth-wrap"><form className="card auth" onSubmit={submit} noValidate>
    <h1>Welcome back</h1><p className="muted">Log in to continue your mission.</p>
    {formError && <div className="alert" role="alert">{formError}</div>}
    <Field id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={set} error={errors.email} />
    <Field id="password" label="Password" type="password" autoComplete="current-password" value={form.password} onChange={set} error={errors.password} />
    <p className="muted" style={{ textAlign: 'right', marginTop: -6 }}><Link to="/forgot-password">Forgot Password?</Link></p>
    <button className="btn btn-primary" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
    <p className="muted">New to CodeNexa? <Link to="/register">Create an account</Link></p></form></div>)
}
