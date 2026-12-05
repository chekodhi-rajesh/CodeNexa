// Backend validation (mirrors src/utils/validate.js; the server is the source of truth).
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const PASSWORD_RULE = 'Use 8–72 characters with at least one letter and one number.'
export const validatePassword = (p) => (typeof p !== 'string' || p.length < 8 || p.length > 72 || !/[A-Za-z]/.test(p) || !/\d/.test(p)) ? PASSWORD_RULE : null
export function validateRegister({ username, email, password }) {
  const e = {}
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username || '')) e.username = 'Use 3–20 letters, numbers or underscores.'
  if (!EMAIL_RE.test(email || '') || email.length > 254) e.email = 'Enter a valid email address.'
  const p = validatePassword(password); if (p) e.password = p
  return e
}
