import './loadEnv.js'
import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { securityHeaders, trustProxy, productionWarnings } from './security.js'
import cookieParser from 'cookie-parser'
import authRoutes from './routes/auth.js'
import progressRoutes from './routes/progress.js'
import challengeRoutes from './routes/challenges.js'
import settingsRoutes, { leaderboardRouter } from './routes/settings.js'
import pushRoutes from './routes/push.js'
import interviewRoutes from './routes/interview.js'
import nexabotRoutes from './routes/nexabot.js'
import * as users from './store/userStore.js'
import { pushConfigured, makeSender } from './services/push.js'
import { startScheduler } from './services/scheduler.js'
import { sandboxConfigured } from './services/sandboxClient.js'
const PORT = process.env.PORT || 4000
const app = express()
app.disable('x-powered-by')
if (trustProxy()) app.set('trust proxy', trustProxy())
app.use('/api/nexabot', express.json({ limit: '64kb' }), nexabotRoutes)
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())
const headers = securityHeaders()
app.use((_req, res, next) => { res.set(headers); next() })
app.use('/api/auth', authRoutes)
app.use('/api/progress', progressRoutes)
app.use('/api/challenges', challengeRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/leaderboard', leaderboardRouter)
app.use('/api/push', pushRoutes)
app.use('/api/interview', interviewRoutes)
app.get('/api/health', (_req, res) => res.json({ ok: true, storage: users.storageName, codeRunner: sandboxConfigured(), backgroundReminders: pushConfigured() }))
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }))
// Production: serve the built website (npm run build makes ../dist) from this same server, so there is one address,
// no CORS and the login cookie stays on one site. Unknown non-API addresses get index.html so page links and refreshes work.
const dist = process.env.FRONTEND_DIST || path.join(path.dirname(fileURLToPath(import.meta.url)), '../dist')
const hasSite = fs.existsSync(path.join(dist, 'index.html'))
if (hasSite) {
  app.use(express.static(dist, { index: false, setHeaders: (res, file) => {
    if (file.endsWith('sw.js') || file.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache')
    else if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')   // file names change when the content changes
  } }))
  app.get(/^(?!\/api(\/|$)).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')))
}
// Any error ends up here as clean JSON, and the real cause is printed in this terminal.
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request.' })
  if (err.status && err.status < 500) return res.status(err.status).json({ error: err.message, fields: err.fields || {} })   // our own 4xx errors, such as a duplicate email
  console.error('[API error]', err)
  res.status(500).json({ error: 'Server error. Check the API terminal for details.' })
})
if (process.env.NODE_ENV === 'production') for (const w of productionWarnings()) console.warn('[production warning]', w)
process.on('unhandledRejection', (e) => console.error('[unhandled rejection]', e))
const server = app.listen(PORT, async () => {
  console.log(`CodeNexa API on http://localhost:${PORT}`)
  console.log(hasSite ? `  website: serving ${dist}` : '  website: no dist folder found (run npm run build in the project folder to serve the site from here)')
  console.log(`  storage: ${users.storageName} | code runner: ${sandboxConfigured() ? 'configured' : 'not configured (Difficult level needs it)'} | background reminders: ${pushConfigured() ? 'configured' : 'not configured'}`)
  if (pushConfigured() && process.env.ALARM_SCHEDULER !== 'off') {   // run ONE scheduler only. Set ALARM_SCHEDULER=off on any extra API copies
    try { const send = await makeSender(); startScheduler({ listUsers: users.listAlarmUsers, send, markSent: users.markPushSent, removeSub: users.removePushSubscription }); console.log('  alarm scheduler running (checks every minute)') }
    catch (e) { console.error('  alarm scheduler NOT started:', e.message, '(run npm install in server/)') }
  }
})
server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Close the other terminal or program using it.` : e); process.exit(1) })
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => {   // finish current requests, then exit (used by Docker, systemd and hosting platforms)
  console.log(`${signal} received, shutting down`); server.close(() => process.exit(0)); setTimeout(() => process.exit(1), 10000).unref()
})
