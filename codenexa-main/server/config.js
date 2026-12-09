export const isProd = process.env.NODE_ENV === 'production'
if (isProd && !process.env.JWT_SECRET) throw new Error('JWT_SECRET must be set in production')
export const SECRET = process.env.JWT_SECRET || 'dev-only-secret-do-not-use-in-production'
export const APP_URL = (process.env.APP_URL || 'http://localhost:4000').replace(/\/$/, '')   // where reset links point

const isConfiguredValue = (val, placeholders = []) => {
  if (typeof val !== 'string') return false
  const trimmed = val.trim()
  return trimmed.length > 0 && !placeholders.includes(trimmed)
}

export const getGmailCredentials = (env = process.env) => {
  const user = isConfiguredValue(env.EMAIL_USER, ['your_gmail_address@gmail.com']) ? env.EMAIL_USER.trim() : ''
  const pass = isConfiguredValue(env.EMAIL_PASS, ['your_gmail_app_password_here']) ? env.EMAIL_PASS.trim() : ''
  return user && pass ? { user, pass } : null
}

// 'email' = Gmail/SMTP configured, 'unavailable' = email delivery not configured
export const mailMode = (env = process.env) => (getGmailCredentials(env) || isConfiguredValue(env.SMTP_HOST) ? 'email' : 'unavailable')
