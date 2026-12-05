import { query } from '../db/pool.js'
import { TTL_MS, hashToken, newToken } from './resetToken.js'
export { TTL_MS }
export async function create(userId, ttlMs = TTL_MS, now = Date.now()) {
  const token = newToken()
  await query('DELETE FROM reset_tokens WHERE user_id = $1 OR expires_at <= $2', [userId, new Date(now)])   // a newer request replaces the older link
  await query('INSERT INTO reset_tokens (hash, user_id, expires_at) VALUES ($1, $2, $3)', [hashToken(token), userId, new Date(now + ttlMs)])
  return token
}
// DELETE ... RETURNING makes use atomic: two people can never both consume the same link.
export async function consume(token, now = Date.now()) {
  const r = await query('DELETE FROM reset_tokens WHERE hash = $1 RETURNING user_id, expires_at', [hashToken(token)]); const row = r.rows[0]
  if (!row) return null
  await query('DELETE FROM reset_tokens WHERE user_id = $1', [row.user_id])
  return new Date(row.expires_at).getTime() > now ? row.user_id : null
}
