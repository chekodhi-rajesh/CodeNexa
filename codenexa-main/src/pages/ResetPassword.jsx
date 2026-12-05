import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Field from '../components/Field.jsx'
import { api } from '../api/client.js'
import { validateReset } from '../utils/validate.js'
export default function ResetPassword() {
  const [params] = useSearchParams(); const token = params.get('token') || ''
  const [form, setForm] = useState({ password: '', confirm: '' }); const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false)
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  async function submit(e) {
    e.preventDefault(); setFormError('')
    const v = validateReset(form); setErrors(v); if (Object.keys(v).length) return
    setBusy(true)
    try { await api('/auth/reset', { method: 'POST', body: { token, password: form.password } }); setDone(true) }
    catch (err) { setErrors(err.fields || {}); setFormError(err.message) } finally { setBusy(false) }
  }
  if (!token) return (<div className="auth-wrap"><div className="card auth"><h1>Reset link needed</h1><p>Open the link from your password reset message, or request a new one.</p>
    <Link className="btn btn-primary" to="/forgot-password">Request a reset link</Link></div></div>)
  if (done) return (<div className="auth-wrap"><div className="card auth"><h1>Password updated</h1><p>Your password was changed. You can now log in with the new one.</p>
    <Link className="btn btn-primary" to="/login">Go to login</Link></div></div>)
  return (<div className="auth-wrap"><form className="card auth" onSubmit={submit} noValidate>
    <h1>Choose a new password</h1>{formError && <div className="alert" role="alert">{formError}</div>}
    <Field id="password" label="New password" type="password" autoComplete="new-password" value={form.password} onChange={set} error={errors.password} hint="At least 8 characters, with a letter and a number" />
    <Field id="confirm" label="Confirm new password" type="password" autoComplete="new-password" value={form.confirm} onChange={set} error={errors.confirm} />
    <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button>
    {formError && /expired|invalid/.test(formError) && <p className="muted"><Link to="/forgot-password">Request a new link</Link></p>}</form></div>)
}
