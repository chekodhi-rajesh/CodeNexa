import crypto from 'crypto'
export const TTL_MS = 30 * 60 * 1000   // a reset link works for 30 minutes
export const hashToken = (t) => crypto.createHash('sha256').update(String(t)).digest('hex')
export const newToken = () => crypto.randomBytes(32).toString('base64url')
