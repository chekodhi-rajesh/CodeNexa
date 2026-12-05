export const isProd = process.env.NODE_ENV === 'production'
if (isProd && !process.env.JWT_SECRET) throw new Error('JWT_SECRET must be set in production')
export const SECRET = process.env.JWT_SECRET || 'dev-only-secret-do-not-use-in-production'
export const APP_URL = (process.env.APP_URL || 'http://localhost:5173').replace(/\/$/, '')   // where reset links point
// 'email' = SMTP configured, 'dev' = link printed in the API terminal, 'unavailable' = production without email
export const mailMode = () => (process.env.SMTP_HOST ? 'email' : isProd ? 'unavailable' : 'dev')
