import { Router } from 'express'
import requireAuth from '../middleware/requireAuth.js'
import wrap from '../middleware/wrap.js'
import * as users from '../store/userStore.js'
import { pushConfigured, vapidPublicKey, validateSubscription } from '../services/push.js'
const router = Router()
router.use(requireAuth)
router.get('/key', (_req, res) => res.json({ enabled: pushConfigured(), publicKey: pushConfigured() ? vapidPublicKey() : null }))
router.post('/subscribe', wrap(async (req, res) => {
  if (!pushConfigured()) return res.status(501).json({ error: 'Background reminders are not set up on this server.' })
  if (!validateSubscription(req.body?.subscription)) return res.status(400).json({ error: 'That browser subscription is not valid.' })
  await users.addPushSubscription(req.userId, req.body.subscription); res.json({ ok: true })
}))
router.delete('/subscribe', wrap(async (req, res) => {
  const endpoint = req.body?.endpoint
  if (typeof endpoint !== 'string' || !endpoint || endpoint.length > 1000) return res.status(400).json({ error: 'Send the endpoint to remove.' })
  await users.removePushSubscription(req.userId, endpoint); res.json({ ok: true })
}))
export default router
