import jwt from 'jsonwebtoken'
import { SECRET } from '../config.js'
import * as users from '../store/userStore.js'
import { sessionValid } from '../services/session.js'
export default async function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies.token, SECRET)
    if (!sessionValid(await users.findById(payload.sub), payload.iat)) throw new Error('session ended')
    req.userId = payload.sub; next()
  } catch { res.status(401).json({ error: 'Please log in to continue.' }) }
}
