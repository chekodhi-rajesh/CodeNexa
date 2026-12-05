import { useState } from 'react'
// Password fields get an eye button inside the input to show or hide the text. Each field has its own state.
const Eye = ({ off }) => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />{off && <line x1="3" y1="3" x2="21" y2="21" />}</svg>)
export default function Field({ id, label, error, hint, ...input }) {
  const [show, setShow] = useState(false)
  const isPassword = input.type === 'password'
  const control = <input id={id} name={id} aria-invalid={!!error} aria-describedby={error ? id + '-err' : undefined} {...input} type={isPassword && show ? 'text' : input.type} />
  return (<div className="field"><label htmlFor={id}>{label}</label>
    {isPassword ? (<div className="pw-wrap">{control}
      <button type="button" className="pw-toggle" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} onClick={() => setShow(s => !s)}><Eye off={show} /></button></div>) : control}
    {hint && !error && <small>{hint}</small>}
    {error && <small id={id + '-err'} className="error" role="alert">{error}</small>}</div>)
}
