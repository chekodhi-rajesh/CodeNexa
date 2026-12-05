// Password-reset tokens. Only a SHA-256 hash of each token is stored, so a leaked file cannot be used to reset anyone.
import { jsonFile } from './jsonFile.js'
import { TTL_MS, hashToken, newToken } from './resetToken.js'
const f = jsonFile('resets.json')
// Creates a token for a user and invalidates any earlier one. Returns the raw token (shown only in the link).
export const create = (userId, ttlMs = TTL_MS, now = Date.now()) => f.lock(async () => {
  const keep = (await f.read()).filter(r => r.expiresAt > now && r.userId !== userId)
  const token = newToken()
  keep.push({ hash: hashToken(token), userId, expiresAt: now + ttlMs }); await f.write(keep); return token
})
// Single use: a valid token is removed (with all other tokens of that user) and returns its user id; otherwise null.
export const consume = (token, now = Date.now()) => f.lock(async () => {
  const all = await f.read(); const hit = all.find(r => r.hash === hashToken(token))
  const keep = all.filter(r => r.expiresAt > now && (!hit || r.userId !== hit.userId))
  if (keep.length !== all.length) await f.write(keep)
  return hit && hit.expiresAt > now ? hit.userId : null
})
