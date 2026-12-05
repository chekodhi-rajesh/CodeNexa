import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import requireAuth from '../middleware/requireAuth.js'
import wrap from '../middleware/wrap.js'
import * as users from '../store/userStore.js'
import { codingList, codingProblem, publicProblem, applyBookmark, scoreMock, applyMock, applyCoding } from '../services/interview.js'
import { gradeProblems } from '../services/difficult.js'
import { sandboxConfigured, runInSandbox } from '../services/sandboxClient.js'
const router = Router()
router.use(requireAuth)
const runLimiter = rateLimit({ windowMs: 60 * 1000, limit: 10, keyGenerator: (req) => req.userId, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many code runs. Wait a minute and try again.' } })
const reply = (fn) => wrap(async (req, res) => {   // our own 4xx errors become clean JSON answers
  try { res.json(await fn(req)) } catch (e) { if (!e.status) throw e; res.status(e.status).json({ error: e.message, fields: e.fields || {}, code: e.code }) }
})
router.get('/', reply(async (req) => ({ state: await users.getInterview(req.userId), coding: codingList() })))
router.put('/bookmarks', reply(async (req) => ({ bookmarks: await users.updateInterview(req.userId, (s) => applyBookmark(s, req.body?.id, req.body?.on)) })))
router.post('/mock', reply(async (req) => { const record = scoreMock(req.body); await users.updateInterview(req.userId, (s) => applyMock(s, record)); return { record } }))
router.get('/coding/:id', reply(async (req) => ({ problem: publicProblem(codingProblem(req.params.id)) })))
router.get('/coding/:id/solution', reply(async (req) => { const p = codingProblem(req.params.id); return { solution: p.ref, explain: p.explain } }))
router.post('/coding/:id/run', runLimiter, reply(async (req) => {
  const p = codingProblem(req.params.id)
  if (!sandboxConfigured()) throw Object.assign(new Error('Running code needs the secure code runner, which is not set up on this server yet. Your code was not run.'), { status: 501, code: 'SANDBOX_PENDING' })
  const g = await gradeProblems([p], [req.body?.code], runInSandbox)   // runs in the sandbox, never on this server
  const r = g.results[0]
  const progress = await users.updateInterview(req.userId, (s) => applyCoding(s, p.id, { correct: r.correct, percent: g.percent }))
  return { correct: r.correct, percent: g.percent, passedTests: r.passedTests, totalTests: r.totalTests, tests: r.tests, progress }
}))
export default router
