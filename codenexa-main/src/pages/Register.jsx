import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Field from '../components/Field.jsx'
import { validateRegister } from '../utils/validate.js'
export default function Register() {
  const { user, register } = useAuth(); const nav = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({}); const [formError, setFormError] = useState(''); const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/dashboard" replace />
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  async function submit(e) {
    e.preventDefault(); setFormError('')
    const v = validateRegister(form); setErrors(v); if (Object.keys(v).length) return
    setBusy(true)
    try { await register({ username: form.username, email: form.email, password: form.password }); nav('/dashboard', { replace: true }) }
    catch (err) { setErrors(err.fields || {}); setFormError(err.message) } finally { setBusy(false) }
  }
  return (<div className="auth-wrap"><form className="card auth" onSubmit={submit} noValidate>
    <h1>Create your account</h1><p className="muted">Start your 45-day Python journey.</p>
    {formError && <div className="alert" role="alert">{formError}</div>}
    <Field id="username" label="Username" autoComplete="username" value={form.username} onChange={set} error={errors.username} hint="3–20 letters, numbers or underscores" />
    <Field id="email" label="Email" type="email" autoComplete="email" value={form.email} onChange={set} error={errors.email} />
    <Field id="password" label="Password" type="password" autoComplete="new-password" value={form.password} onChange={set} error={errors.password} hint="At least 8 characters, with a letter and a number" />
    <Field id="confirm" label="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={set} error={errors.confirm} />
    <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
    <p className="muted">Already have an account? <Link to="/login">Log in</Link></p></form></div>)
}
