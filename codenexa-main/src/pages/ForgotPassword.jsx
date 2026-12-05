import { useState } from 'react'
import { Link } from 'react-router-dom'
import Field from '../components/Field.jsx'
import { api } from '../api/client.js'
import { validateEmail } from '../utils/validate.js'
// The answer is the same whether or not the email has an account, so nobody can use this page to find out who is registered.
const NOTES = {
  dev: 'Development mode: email sending is not set up, so the reset link was printed in the terminal where the API is running. Open that link to choose a new password.',
  email: 'Check your inbox, and your spam folder too. The link works for 30 minutes.',
  unavailable: 'Password recovery by email has not been set up on this server yet. Please contact the site administrator.' }
export default function ForgotPassword() {
  const [email, setEmail] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState(null)
  async function submit(e) {
    e.preventDefault(); setError('')
    const v = validateEmail(email); if (v) return setError(v)
    setBusy(true)
    try { setDone(await api('/auth/forgot', { method: 'POST', body: { email: email.trim() } })) }
    catch (err) { setError(err.fields?.email || err.message) } finally { setBusy(false) }
  }
  if (done) return (<div className="auth-wrap"><div className="card auth"><h1>Check your email</h1>
    <p>{done.message}</p><div className="alert info" role="status">{NOTES[done.mode] || NOTES.unavailable}</div>
    <Link className="btn" to="/login">Back to login</Link></div></div>)
  return (<div className="auth-wrap"><form className="card auth" onSubmit={submit} noValidate>
    <h1>Forgot your password?</h1><p className="muted">Enter the email you registered with and we will prepare a reset link.</p>
    <Field id="email" label="Email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} error={error} />
    <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait…' : 'Send reset link'}</button>
    <p className="muted"><Link to="/login">Back to login</Link></p></form></div>)
}
