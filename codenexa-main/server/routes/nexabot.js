import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import wrap from '../middleware/wrap.js'
import { askNexaBot } from '../services/nexabot.js'
import { sandboxConfigured, runInSandbox } from '../services/sandboxClient.js'

const router = Router()

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many questions in one minute. Please wait a moment and try again.' },
})

const runLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many code runs in one minute. Please wait a moment and try again.' },
})

router.get('/status', (_req, res) => {
  const key = process.env.GEMINI_API_KEY
  const configured = Boolean(key && key.trim() && key.trim() !== 'your_gemini_api_key_here')
  res.json({
    ok: true,
    botName: 'Ask Nexa about Python',
    mode: configured ? 'gemini' : 'demo',
    serverRunner: sandboxConfigured(),
  })
})

router.post('/chat', chatLimiter, wrap(async (req, res) => {
  const body = req.body || {}
  try {
    const result = await askNexaBot({
      message: body.message,
      history: body.history,
      currentDay: body.currentDay,
      currentTopic: body.currentTopic,
      currentGroup: body.currentGroup,
      objectives: body.objectives,
      learnerName: body.learnerName,
    })
    res.json(result)
  } catch (err) {
    const status = err?.status || 500
    if (status >= 500) console.error('[nexabot]', err.message)
    res.status(status).json({ error: err?.message || 'Unable to reach Ask Nexa about Python right now.' })
  }
}))

export function parseRunPayload(body) {
  const code = body?.code
  if (typeof code !== 'string' || !code.trim() || code.length > 10000) {
    return { error: 'Send 1 to 10,000 characters of Python code.' }
  }
  const stdin = body?.stdin === undefined || body?.stdin === null ? '' : body.stdin
  if (typeof stdin !== 'string' || stdin.length > 2000) {
    return { error: 'Program input must be up to 2,000 characters.' }
  }
  return { code, stdin }
}

router.post('/run', runLimiter, wrap(async (req, res) => {
  const parsed = parseRunPayload(req.body)
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error })
  }
  if (!sandboxConfigured()) {
    return res.status(501).json({ error: 'Server Python runner is not configured.', code: 'SANDBOX_PENDING' })
  }
  const [result] = await runInSandbox(parsed.code, [parsed.stdin])
  const output = [result?.stdout, result?.timedOut ? '[Timed out]' : ''].filter(Boolean).join('\n').trim()
  const error = result?.exitCode !== 0 || result?.stderr ? (result?.stderr || 'Runtime error').trim() : null
  res.json({ output, error })
}))

export default router
