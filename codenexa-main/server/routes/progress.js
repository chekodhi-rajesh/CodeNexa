import { Router } from 'express'
import requireAuth from '../middleware/requireAuth.js'
import wrap from '../middleware/wrap.js'
import * as users from '../store/userStore.js'
import { summarize } from '../services/progress.js'
const router = Router()
router.use(requireAuth)
router.get('/', wrap(async (req, res) => res.json({ summary: summarize(await users.getProgress(req.userId)) })))
export default router
