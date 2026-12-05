import { Router } from 'express'
import requireAuth from '../middleware/requireAuth.js'
import wrap from '../middleware/wrap.js'
import * as users from '../store/userStore.js'
import { buildLeaderboard } from '../services/leaderboard.js'
const router = Router()
router.use(requireAuth)
router.get('/', wrap(async (req, res) => res.json({ settings: await users.getSettings(req.userId) })))
router.put('/', wrap(async (req, res) => {
  try { res.json({ settings: await users.updateSettings(req.userId, req.body) }) }
  catch (e) { if (!e.status) throw e; res.status(e.status).json({ error: e.message, fields: e.fields || {} }) }
}))
export const leaderboardRouter = Router()
leaderboardRouter.use(requireAuth)
leaderboardRouter.get('/', wrap(async (_req, res) => res.json({ leaderboard: buildLeaderboard(await users.all()) })))
export default router
