import { Router } from 'express'
import requireAuth from '../middleware/requireAuth.js'
import wrap from '../middleware/wrap.js'
import * as users from '../store/userStore.js'
import { isUnlocked } from '../services/progress.js'
import { publicView } from '../services/challenges.js'
import { submitAttempt, recordAttempt } from '../services/attempts.js'
import { gradeDifficult } from '../services/difficult.js'
import { sandboxConfigured, runInSandbox } from '../services/sandboxClient.js'
import rateLimit from 'express-rate-limit'
import { summarize } from '../services/progress.js'
const router = Router()
// Running code is expensive, so each learner gets 10 runs a minute.
const runLimiter = rateLimit({ windowMs: 60 * 1000, limit: 10, keyGenerator: (req) => req.userId, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many code runs. Wait a minute and try again.' } })
const limitRuns = (req, res, next) => (req.params.level === 'difficult' ? runLimiter(req, res, next) : next())
router.use(requireAuth)
async function guard(req, res, next) {   // locked days cannot be attempted
  const day = /^\d+$/.test(req.params.day) ? +req.params.day : 0
  if (day < 1 || day > 45) return res.status(404).json({ error: 'Day not found.' })
  if (!isUnlocked(await users.getProgress(req.userId), day)) return res.status(403).json({ error: `Day ${day} is locked. Complete Day ${day - 1} first.` })
  req.day = day; next()
}
const run = (fn) => (req, res) => { try { res.json(fn(req)) } catch (e) { res.status(e.status || 500).json({ error: e.status ? e.message : 'Something went wrong.', code: e.code }) } }
router.get('/:day/:level', wrap(guard), run((req) => publicView(req.day, req.params.level)))
router.post('/:day/:level/grade', wrap(guard), limitRuns, async (req, res) => {
  try {   // grades on the server, then saves the score, XP and unlocking in one step
    let out
    if (req.params.level === 'difficult') {   // the code runs in the separate sandbox service, outside any file or database lock
      if (!sandboxConfigured()) throw Object.assign(new Error('Running code needs the secure code runner, which is not set up on this server yet. Your code was not run or saved.'), { status: 501, code: 'SANDBOX_PENDING' })
      const g = await gradeDifficult(req.day, req.body?.answers, runInSandbox)
      out = await users.updateProgress(req.userId, (p) => recordAttempt(p, req.day, 'difficult', g))
    } else out = await users.updateProgress(req.userId, (p) => submitAttempt(p, req.day, req.params.level, req.body?.answers))
    res.json({ ...out.grade, record: out.record, summary: summarize(await users.getProgress(req.userId)) })
  } catch (e) {
    if (!e.status) console.error('[API error]', e)
    res.status(e.status || 500).json({ error: e.status ? e.message : 'Something went wrong. Your score was not saved.', code: e.code })
  }
})
export default router
