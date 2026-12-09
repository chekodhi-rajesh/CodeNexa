import { useState } from 'react'
import { Link } from 'react-router-dom'
import Field from '../components/Field.jsx'
import { api } from '../api/client.js'
import { validateEmail } from '../utils/validate.js'

// The answer is the same whether or not the email has an account, so nobody can use this page to find out who is registered.
export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(null)

  async function submit(e) {
    e.preventDefault()
    setFieldError('')
    setFormError('')
    const v = validateEmail(email)
    if (v) return setFieldError(v)
    setBusy(true)
    try {
      setDone(await api('/auth/forgot', { method: 'POST', body: { email: email.trim() } }))
    } catch (err) {
      if (err.fields?.email) setFieldError(err.fields.email)
      else setFormError(err.message || 'Could not send the password reset email. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div className="auth-wrap">
        <div className="card auth">
          <h1>Check your email</h1>
          <p>{done.message}</p>
          <div className="alert info" role="status">
            Check your inbox and spam folder for the reset link. It expires in 30 minutes and can only be used once.
          </div>
          <Link className="btn" to="/login">Back to login</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-wrap">
      <form className="card auth" onSubmit={submit} noValidate>
        <h1>Forgot your password?</h1>
        <p className="muted">Enter the email you registered with and we will send a password reset link.</p>
        {formError && <div className="alert" role="alert">{formError}</div>}
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          error={fieldError}
        />
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
        <p className="muted"><Link to="/login">Back to login</Link></p>
      </form>
    </div>
  )
}
