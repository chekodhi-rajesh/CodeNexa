import { dueForPush } from './alarmSchedule.js'
import { normalize, summarize } from './progress.js'
// One pass: send a reminder to every learner whose alarm is due. Dependencies are passed in so this can be tested without a push service.
export async function runOnce({ listUsers, send, markSent, removeSub, now = new Date() }) {
  const stats = { checked: 0, due: 0, sent: 0, removed: 0, failed: 0 }
  for (const u of await listUsers()) {
    stats.checked++
    const subs = u.pushSubscriptions || []; if (!subs.length) continue
    const key = dueForPush(u.settings?.alarm, now, u.pushLastKey); if (!key) continue
    stats.due++
    const day = summarize(normalize(u.progress)).currentDay
    const payload = { title: 'Time to learn Python! 🐍', body: day ? `Day ${day} is waiting for you. Keep your streak going!` : 'Your daily Python mission is waiting.', url: '/dashboard' }
    let delivered = 0
    for (const s of subs) {
      try { await send(s, payload); delivered++; stats.sent++ }
      catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { await removeSub(u.id, s.endpoint); stats.removed++ } else { stats.failed++; console.error('[alarm] push failed:', e.statusCode || e.message) } }
    }
    if (delivered) await markSent(u.id, key)   // once per local day. If every send failed, it is tried again next minute
  }
  return stats
}
export function startScheduler(deps, intervalMs = 60000) {
  let busy = false
  const tick = async () => {
    if (busy) return; busy = true
    try { const s = await runOnce(deps); if (s.sent || s.removed || s.failed) console.log('[alarm]', JSON.stringify(s)) }
    catch (e) { console.error('[alarm] scheduler error:', e.message) } finally { busy = false }
  }
  const id = setInterval(tick, intervalMs); id.unref?.(); return () => clearInterval(id)
}
