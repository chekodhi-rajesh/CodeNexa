import http from 'node:http'
import crypto from 'node:crypto'
import { runCode, LIMITS } from './runner.js'
const MAX_BODY = 64 * 1024
const same = (a, b) => { const h = (s) => crypto.createHash('sha256').update(String(s)).digest(); return crypto.timingSafeEqual(h(a), h(b)) }
// What the API server may ask for. Anything else is refused.
export function validate(body) {
  if (!body || typeof body !== 'object') return 'Send a JSON object.'
  if (typeof body.code !== 'string' || !body.code.trim() || body.code.length > LIMITS.maxCode) return `code must be text of 1 to ${LIMITS.maxCode} characters.`
  if (!Array.isArray(body.inputs) || !body.inputs.length || body.inputs.length > LIMITS.maxTests) return `inputs must be a list of 1 to ${LIMITS.maxTests} items.`
  if (body.inputs.some(i => typeof i !== 'string' || i.length > LIMITS.maxInput)) return `each input must be text of at most ${LIMITS.maxInput} characters.`
  return null
}
export function createApp({ token, run = runCode, maxConcurrent = 2, maxQueue = 8 }) {
  let active = 0; const waiting = []
  const acquire = async () => { if (active < maxConcurrent) { active++; return }; if (waiting.length >= maxQueue) throw Object.assign(new Error('The runner is busy. Try again in a moment.'), { status: 503 }); await new Promise(r => waiting.push(r)) }
  const release = () => { const next = waiting.shift(); if (next) next(); else active-- }   // the slot passes straight to the next waiter
  const send = (res, status, data) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(data)) }
  return http.createServer(async (req, res) => {
    try {
      if (req.method === 'GET' && req.url === '/health') return send(res, 200, { ok: true })
      if (req.method !== 'POST' || req.url !== '/run') return send(res, 404, { error: 'Not found.' })
      const auth = req.headers.authorization || ''
      if (!auth.startsWith('Bearer ') || !same(auth.slice(7), token)) return send(res, 401, { error: 'Unauthorized.' })
      let raw = ''; for await (const chunk of req) { raw += chunk; if (raw.length > MAX_BODY) return send(res, 413, { error: 'Request too large.' }) }
      let body; try { body = JSON.parse(raw) } catch { return send(res, 400, { error: 'Invalid JSON.' }) }
      const problem = validate(body); if (problem) return send(res, 400, { error: problem })
      await acquire()
      try { send(res, 200, { results: await run(body.code, body.inputs) }) } finally { release() }
    } catch (e) { if (!e.status) console.error('[sandbox]', e); send(res, e.status || 500, { error: e.status ? e.message : 'The runner failed.' }) }
  })
}
