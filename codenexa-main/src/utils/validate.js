// Frontend validation for instant feedback. The server re-validates everything.
export function validateRegister({ username, email, password, confirm }) {
  const e = {}
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) e.username = 'Use 3–20 letters, numbers or underscores.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address.'
  if (password.length < 8 || password.length > 72 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
    e.password = 'Use 8–72 characters with at least one letter and one number.'
  if (confirm !== password) e.confirm = 'Passwords do not match.'
  return e
}
export function validateLogin({ email, password }) {
  const e = {}
  if (!email.trim()) e.email = 'Enter your email.'
  if (!password) e.password = 'Enter your password.'
  return e
}
export function validateEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? '' : 'Enter a valid email address.' }
export function validateReset({ password, confirm }) {
  const e = {}
  if (password.length < 8 || password.length > 72 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) e.password = 'Use 8–72 characters with at least one letter and one number.'
  if (confirm !== password) e.confirm = 'Passwords do not match.'
  return e
}
