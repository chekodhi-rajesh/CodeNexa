import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import rateLimit from 'express-rate-limit'
import * as users from '../store/userStore.js'
import { validateRegister, EMAIL_RE } from '../validate.js'
import * as recovery from '../services/recovery.js'
import { changePassword } from '../services/account.js'
import { sendResetEmail } from '../services/mailer.js'
import requireAuth from '../middleware/requireAuth.js'
import wrap from '../middleware/wrap.js'
import { SECRET, APP_URL, mailMode } from '../config.js'
import { cookieSecure } from '../security.js'

const router = Router()
router.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many attempts. Try again in 15 minutes.' } }))

const startSession = (res, user) => res.cookie('token', jwt.sign({ sub: user.id }, SECRET, { expiresIn: '7d' }),
  { httpOnly: true, sameSite: 'lax', secure: cookieSecure(), maxAge: 7 * 864e5 })

router.post('/register', wrap(async (req, res) => {
  const { username, email, password } = req.body || {}
  const fields = validateRegister({ username, email, password })
  if (Object.keys(fields).length) return res.status(400).json({ error: 'Check the highlighted fields.', fields })
  if (await users.findByEmail(email)) return res.status(409).json({ error: 'That email is already registered.', fields: { email: 'Already registered. Try logging in.' } })
  if (await users.findByUsername(username)) return res.status(409).json({ error: 'That username is taken.', fields: { username: 'Username is taken.' } })
  const user = await users.create({ username, email, passwordHash: await bcrypt.hash(password, 12) })
  startSession(res, user)
  res.status(201).json({ user: users.publicUser(user) })
}))

// Constant-ish work and one generic message so attackers can't tell which emails exist.
const DUMMY = bcrypt.hashSync('not-a-real-password', 12)
router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body || {}
  if (typeof email !== 'string' || typeof password !== 'string') return res.status(400).json({ error: 'Enter your email and password.' })
  const user = await users.findByEmail(email)
  const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY)
  if (!user || !ok) return res.status(401).json({ error: 'Email or password is incorrect.' })
  startSession(res, user)
  res.json({ user: users.publicUser(user) })
}))

router.post('/logout', (_req, res) => { res.clearCookie('token'); res.json({ ok: true }) })
router.get('/me', requireAuth, wrap(async (req, res) => {
  const user = await users.findById(req.userId)
  if (!user) { res.clearCookie('token'); return res.status(401).json({ error: 'Session expired.' }) }
  res.json({ user: users.publicUser(user) })
}))
// Forgot password: always the same answer, whether or not the email has an account.
const forgotLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many requests. Try again in 15 minutes.' } })
router.post('/forgot', forgotLimiter, wrap(async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : ''
  if (!EMAIL_RE.test(email) || email.length > 254) return res.status(400).json({ error: 'Enter a valid email address.', fields: { email: 'Enter a valid email address.' } })
  if (mailMode() !== 'email') return res.status(503).json({ error: 'Password reset email service is not configured. Set EMAIL_USER and EMAIL_PASS in server/.env.' })
  try {
    await recovery.requestReset(email, { baseUrl: APP_URL, send: sendResetEmail })
    res.json({ ok: true, message: 'If that email is registered, a password reset link has been sent to your email.', mode: 'email' })
  } catch (e) {
    console.error('[forgot]', e)
    res.status(e.status || 502).json({ error: e.message || 'Could not send the password reset email right now. Please try again later.' })
  }
}))
router.post('/reset', wrap(async (req, res) => {
  try {
    await recovery.completeReset(req.body?.token, req.body?.password, (p) => bcrypt.hash(p, 12))
    res.json({ ok: true })
  } catch (e) {
    if (!e.status) throw e
    res.status(e.status).json({ error: e.message, fields: e.fields || {} })
  }
}))
// Change your own password (needs the current one). A fresh session starts so this device stays signed in.
router.post('/change-password', requireAuth, wrap(async (req, res) => {
  try {
    await changePassword(req.userId, req.body?.current, req.body?.password, { compare: bcrypt.compare, hash: (p) => bcrypt.hash(p, 12) })
    startSession(res, { id: req.userId }); res.json({ ok: true })
  } catch (e) { if (!e.status) throw e; res.status(e.status).json({ error: e.message, fields: e.fields || {} }) }
}))
export default router
